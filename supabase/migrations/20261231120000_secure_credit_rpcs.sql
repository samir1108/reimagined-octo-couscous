-- Security hardening: lock down privileged credit RPCs.
-- The blanket "GRANT EXECUTE ON ALL FUNCTIONS" migration re-opened these to
-- anon/authenticated, allowing negative-amount credit creation and
-- cross-user balance manipulation. They are only ever called by edge
-- functions using the service role key.

REVOKE EXECUTE ON FUNCTION public.check_and_deduct_credits(uuid, bigint, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_credit_balance(uuid, bigint) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.check_credit_balance(p_user_id uuid, p_min_balance bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_bal BIGINT;
BEGIN
  SELECT balance_paise INTO v_bal FROM public.user_credits WHERE user_id = p_user_id;
  v_bal := COALESCE(v_bal, 0);
  RETURN jsonb_build_object(
    'balance', v_bal,
    'sufficient', v_bal >= GREATEST(COALESCE(p_min_balance, 0), 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.check_and_deduct_credits(p_user_id uuid, p_amount bigint, p_description text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_bal BIGINT; v_new BIGINT;
BEGIN
  -- Never allow zero/negative amounts (a negative amount used to ADD credits).
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'invalid amount';
  END IF;

  SELECT balance_paise INTO v_bal FROM public.user_credits WHERE user_id = p_user_id FOR UPDATE;
  IF v_bal IS NULL THEN
    RETURN jsonb_build_object('success', false, 'balance', 0, 'error', 'insufficient_credits');
  END IF;
  IF v_bal < p_amount THEN
    RETURN jsonb_build_object('success', false, 'balance', v_bal, 'error', 'insufficient_credits');
  END IF;

  v_new := v_bal - p_amount;
  UPDATE public.user_credits SET balance_paise = v_new, updated_at = now() WHERE user_id = p_user_id;
  INSERT INTO public.credit_transactions(user_id, amount_paise, balance_after_paise, kind, description)
  VALUES (p_user_id, -p_amount, v_new, 'debit', p_description);
  RETURN jsonb_build_object('success', true, 'balance', v_new);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_and_deduct_credits(uuid, bigint, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_credit_balance(uuid, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_deduct_credits(uuid, bigint, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.check_credit_balance(uuid, bigint) TO service_role;
