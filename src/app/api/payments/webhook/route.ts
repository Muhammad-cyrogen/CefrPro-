import { NextResponse } from "next/server";
import { z } from "zod";
import { activateUserProPlan } from "@/lib/db";

const PaymentWebhookSchema = z.object({
  provider: z.enum(["payme", "click", "manual"]).default("payme"),
  username: z.string().trim().min(2),
  amount_uzs: z.number().int().min(1000).default(49000),
  external_id: z.string().optional(),
  days: z.number().int().min(1).max(365).default(30),
});

/**
 * Payment Webhook endpoint for Payme / Click / automated Pro activations.
 * Secured via X-Payment-Secret header matching PAYMENT_WEBHOOK_SECRET in Vercel.
 */
export async function POST(req: Request) {
  try {
    const expectedSecret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!expectedSecret) {
      return NextResponse.json(
        { error: "Payment webhook not configured yet (set PAYMENT_WEBHOOK_SECRET)." },
        { status: 503 }
      );
    }

    const providedSecret = req.headers.get("x-payment-secret");
    if (providedSecret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = PaymentWebhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const res = await activateUserProPlan({
      usernameOrUserId: parsed.data.username,
      provider: parsed.data.provider,
      amountUzs: parsed.data.amount_uzs,
      externalId: parsed.data.external_id,
      days: parsed.data.days,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 404 });
    }

    return NextResponse.json({ ok: true, plan: "pro", days: parsed.data.days });
  } catch (error) {
    console.error("Payment webhook error:", error);
    return NextResponse.json(
      { error: "Payment webhook failed" },
      { status: 500 }
    );
  }
}
