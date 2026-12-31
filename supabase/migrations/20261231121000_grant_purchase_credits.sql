-- Atomic, idempotent credit grant for verified Razorpay payments.
-- Fixes two bugs in the edge function path:
--   1. race between concurrent verify calls could credit twice;
--   2. credit_transactions insert omitted NOT NULL columns (kind, balance_after_paise).
-- Only callable by the service role (used by the payments edge function).

CREATE OR REPLACE FUNCTION public.grant_purchase_credits(
  p_user_id uuid,
  p_amount_paise bigint,
  p_credits_paise bigint,
  p_payment_id text,
  p_order_id text
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_balance BIGINT;
BEGIN
  IF p_user_id IS NULL OR p_amount_paise <= 0 OR p_credits_paise <= 0 OR p_payment_id IS NULL OR length(p_payment_id) = 0 THEN
    RAISE EXCEPTION 'invalid purchase parameters';
  END IF;

  -- Reserve the payment id first. The unique partial index on
  -- razorpay_payment_id makes this the idempotency gate.
  BEGIN
    INSERT INTO public.credit_transactions (
      user_id, amount_paise, balance_after_paise, kind, description,
      type, credits_paise, razorpay_payment_id, razorpay_order_id
    ) VALUES (
      p_user_id, p_amount_paise, 0, 'purchase', 'Credit purchase',
      'purchase', p_credits_paise, p_payment_id, p_order_id
    );
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('success', true, 'already_credited', true);
  END;

  INSERT INTO public.user_credits (user_id, balance_paise, lifetime_paise, total_purchased_paise)
  VALUES (p_user_id, p_credits_paise, p_credits_paise, p_amount_paise)
  ON CONFLICT (user_id) DO UPDATE SET
    balance_paise = public.user_credits.balance_paise + p_credits_paise,
    lifetime_paise = COALESCE(public.user_credits.lifetime_paise, 0) + p_credits_paise,
    total_purchased_paise = COALESCE(public.user_credits.total_purchased_paise, 0) + p_amount_paise,
    updated_at = now()
  RETURNING balance_paise INTO v_balance;

  UPDATE public.credit_transactions
     SET balance_after_paise = v_balance
   WHERE razorpay_payment_id = p_payment_id;

  RETURN jsonb_build_object('success', true, 'balance_paise', v_balance, 'credits_added', p_credits_paise);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.grant_purchase_credits(uuid, bigint, bigint, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_purchase_credits(uuid, bigint, bigint, text, text) TO service_role;
