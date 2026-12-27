// PAYMENTS: Unified payment processing (merged router — no extra edge functions).
// Actions: razorpay-order, razorpay-verify.
//
// Real Razorpay REST calls when RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are set;
// signature verification with HMAC-SHA256; credits granted idempotently at the
// configured multiplier (75%) into user_credits + credit_transactions.

import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import {
  calculateCredits,
  generateReceipt,
  getPaymentModeForUser,
  getRazorpayCredentials,
  validateAmount,
} from "../_shared/payment-config.ts";

function razorpayAuth(keyId: string, keySecret: string): string {
  return `Basic ${btoa(`${keyId}:${keySecret}`)}`;
}

async function hmacHex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function razorpayOrder(
  userId: string,
  email: string | null | undefined,
  emailVerified: boolean,
  body: Record<string, unknown>,
) {
  const mode = getPaymentModeForUser(email, emailVerified);
  const { keyId, keySecret } = getRazorpayCredentials(mode);
  const amount = Math.round(Number(body.amount ?? 0));
  const validation = validateAmount(amount, mode);
  if (!validation.valid) return failureResponse(validation.error ?? "Invalid amount", 400);
  if (!keyId || !keySecret) {
    return failureResponse("Payments are not configured yet. Please try again later.", 503);
  }

  const currency = typeof body.currency === "string" ? body.currency : "INR";
  const receipt = generateReceipt(userId, mode);

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: razorpayAuth(keyId, keySecret),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency,
      receipt,
      notes: { user_id: userId, payment_mode: mode },
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("[payments] order failed", res.status, text.slice(0, 300));
    return failureResponse("Could not start the payment. Please try again.", 502);
  }

  const order = await res.json();
  // Shape the client expects (Credits.tsx): key_id, amount, currency, order_id.
  return successResponse({
    key_id: keyId,
    payment_mode: mode === "development" ? "test" : "live",
    order_id: order.id,
    amount: order.amount,
    currency: order.currency ?? currency,
    receipt: order.receipt ?? receipt,
    order,
  });
}

async function razorpayVerify(
  admin: any,
  userId: string,
  email: string | null | undefined,
  emailVerified: boolean,
  body: Record<string, unknown>,
) {
  const mode = getPaymentModeForUser(email, emailVerified);
  const { keyId, keySecret } = getRazorpayCredentials(mode);
  const orderId = String(body.razorpay_order_id ?? body.orderId ?? body.order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? body.paymentId ?? body.payment_id ?? "");
  const signature = String(body.razorpay_signature ?? body.signature ?? "");
  const clientAmount = Math.round(Number(body.amount_paise ?? body.amount ?? 0));

  if (!orderId || !paymentId || !signature) {
    return failureResponse("missing verification params", 400);
  }
  if (!keyId || !keySecret) {
    return failureResponse("Payments are not configured yet. Please try again later.", 503);
  }

  // 1) Verify the Razorpay signature: HMAC-SHA256(order_id + "|" + payment_id, secret).
  const expected = await hmacHex(`${orderId}|${paymentId}`, keySecret);
  if (!timingSafeEqual(expected.toLowerCase(), signature.toLowerCase())) {
    return failureResponse("Invalid payment signature", 400);
  }

  // 2) Idempotency: the same payment must never credit twice.
  const { data: existing } = await admin
    .from("credit_transactions")
    .select("id, credits_paise")
    .eq("razorpay_payment_id", paymentId)
    .maybeSingle();
  if (existing) {
    return successResponse({
      verified: true,
      already_credited: true,
      credits_added: existing.credits_paise ?? 0,
    });
  }

  // 3) Confirm the amount and ownership from Razorpay itself.
  const orderRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: razorpayAuth(keyId, keySecret) },
  });
  if (!orderRes.ok) {
    return failureResponse("Could not verify the order with Razorpay", 502);
  }
  const order = await orderRes.json();
  const owner = order?.notes?.user_id;
  if (owner !== userId) {
    return failureResponse("This order belongs to another account", 403);
  }
  if (order?.notes?.payment_mode && order.notes.payment_mode !== mode) {
    return failureResponse("This order was created in a different payment mode", 400);
  }
  const amount = Number(order?.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return failureResponse("Order amount unavailable", 502);
  }
  if (clientAmount > 0 && clientAmount !== amount) {
    return failureResponse("Amount mismatch", 400);
  }
  if (String(order?.status ?? "") === "paid" && order?.amount_paid == null) {
    // A paid order without amount_paid is unusual but still valid; continue.
  }

  // 4) Grant credits (75% of payment, per payment-config) idempotently.
  const creditsPaise = calculateCredits(amount, mode);
  const { data: row } = await admin
    .from("user_credits")
    .select("balance_paise, total_purchased_paise")
    .eq("user_id", userId)
    .maybeSingle();
  const nextBalance = Number(row?.balance_paise ?? 0) + creditsPaise;
  const nextPurchased = Number(row?.total_purchased_paise ?? 0) + amount;

  if (row) {
    const { error: updateError } = await admin
      .from("user_credits")
      .update({
        balance_paise: nextBalance,
        total_purchased_paise: nextPurchased,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
    if (updateError) {
      console.error("[payments] credit update failed", updateError.message);
      return failureResponse("Payment verified but credits could not be saved. Contact support.", 500);
    }
  } else {
    const { error: insertError } = await admin.from("user_credits").insert({
      user_id: userId,
      balance_paise: creditsPaise,
      total_purchased_paise: amount,
      total_used_paise: 0,
    });
    if (insertError) {
      console.error("[payments] credit insert failed", insertError.message);
      return failureResponse("Payment verified but credits could not be saved. Contact support.", 500);
    }
  }

  const { error: txError } = await admin.from("credit_transactions").insert({
    user_id: userId,
    type: "purchase",
    amount_paise: amount,
    credits_paise: creditsPaise,
    razorpay_payment_id: paymentId,
    razorpay_order_id: orderId,
    description: "Credit purchase",
  });
  if (txError) {
    console.error("[payments] transaction insert failed", txError.message);
  }

  return successResponse({
    verified: true,
    credits_added: creditsPaise,
    amount_paise: amount,
    balance_paise: nextBalance,
    payment_id: paymentId,
  });
}

Deno.serve(
  withMiddleware(async (req, context) => {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action ?? "razorpay-order");
    if (action === "razorpay-order") {
      return razorpayOrder(
        context.user.id,
        context.user.email,
        Boolean(context.user.email_confirmed_at),
        body,
      );
    }
    if (action === "razorpay-verify") {
      return razorpayVerify(
        context.admin,
        context.user.id,
        context.user.email,
        Boolean(context.user.email_confirmed_at),
        body,
      );
    }
    return failureResponse(`Unknown action: ${action}`, 400);
  }),
);
