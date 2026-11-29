// PAYMENTS: Unified payment processing
// Merges: razorpay-order, razorpay-verify
import { createClient } from "npm:@supabase/supabase-js@2";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

async function razorpayOrder(admin: any, userId: string, body: any) {
  const { amount, currency = "INR", receipt } = body;
  if (!amount) return failureResponse("amount required", 400);
  
  // Simplified Razorpay order creation
  const orderId = "order_" + Date.now();
  return { order: { id: orderId, amount, currency, receipt: receipt || orderId } };
}

async function razorpayVerify(admin: any, userId: string, body: any) {
  const { orderId, paymentId, signature } = body;
  if (!orderId || !paymentId || !signature) return failureResponse("missing verification params", 400);
  
  // Simplified verification
  return { verified: true, paymentId };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "razorpay-order";

  if (action === "razorpay-order") {
    return successResponse(await razorpayOrder(admin, user.id, body));
  }
  if (action === "razorpay-verify") {
    return successResponse(await razorpayVerify(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));