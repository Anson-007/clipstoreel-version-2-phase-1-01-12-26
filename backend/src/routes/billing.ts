import crypto from "crypto";
import { Router, type Request } from "express";
import { env } from "../config/env";
import { getPlanPack, listPlanPacks } from "../config/plans";
import { supabaseAdmin } from "../config/supabase";
import { optionalAuth, requireAuth } from "../middleware/auth";

export const billingRouter = Router();

interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

function safeHexEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(
      Buffer.from(a, "utf8"),
      Buffer.from(b, "utf8"),
    );
  } catch {
    return false;
  }
}

// Public plan metadata + signed-in user's recent payment history
billingRouter.get("/plan", optionalAuth, async (req, res) => {
  let payments: unknown[] = [];

  if (req.user?.id) {
    const { data } = await supabaseAdmin
      .from("payments")
      .select(
        "id, plan_id, razorpay_order_id, razorpay_payment_id, amount_paise, currency, credits_added, clean_credits_added, watermarked_credits_reset, status, created_at, paid_at",
      )
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false })
      .limit(10);
    payments = data || [];
  }

  const proPack = getPlanPack("pro")!;

  res.json({
    razorpayConfigured: env.RAZORPAY_CONFIGURED,
    pack: proPack,
    packs: listPlanPacks(),
    payments,
  });
});

// Create a Razorpay order server-side for the selected planId (defaults to "pro")
billingRouter.post("/create-order", requireAuth, async (req, res) => {
  if (!env.RAZORPAY_CONFIGURED) {
    res.status(503).json({
      error:
        "Razorpay checkout is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
      code: "RAZORPAY_NOT_CONFIGURED",
    });
    return;
  }

  const pack = getPlanPack(req.body?.planId);
  if (!pack) {
    res.status(400).json({ error: "Invalid planId." });
    return;
  }

  const userId = req.user!.id;
  const receipt = `ctr_${pack.id}_${Date.now()}_${userId.slice(0, 6)}`;

  try {
    const authHeader = Buffer.from(
      `${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`,
    ).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: pack.amountPaise,
        currency: pack.currency,
        receipt,
        notes: {
          user_id: userId,
          plan_id: pack.id,
        },
      }),
    });

    const orderData = (await rzpRes.json().catch(() => null)) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string };
    } | null;

    if (!rzpRes.ok || !orderData?.id) {
      res.status(502).json({
        error:
          orderData?.error?.description ||
          "Failed to create Razorpay order. Check your API keys.",
      });
      return;
    }

    const { error: dbErr } = await supabaseAdmin.from("payments").insert({
      user_id: userId,
      plan_id: pack.id,
      razorpay_order_id: orderData.id,
      amount_paise: pack.amountPaise,
      currency: pack.currency,
      credits_added: pack.creditsAdded,
      clean_credits_added: pack.cleanCreditsAdded,
      watermarked_credits_reset: pack.watermarkedCreditsReset,
      draft_slots_granted: pack.draftSlots,
      status: "created",
    });

    if (dbErr) {
      res.status(500).json({ error: dbErr.message });
      return;
    }

    res.json({
      orderId: orderData.id,
      planId: pack.id,
      amount: orderData.amount ?? pack.amountPaise,
      currency: orderData.currency ?? pack.currency,
      keyId: env.RAZORPAY_KEY_ID,
      cleanCreditsAdded: pack.cleanCreditsAdded,
      watermarkedCreditsReset: pack.watermarkedCreditsReset,
      creditsAdded: pack.creditsAdded,
    });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Unexpected Razorpay order error.",
    });
  }
});

// Verify Razorpay Checkout signature & credit user atomically
billingRouter.post("/verify-payment", requireAuth, async (req, res) => {
  if (!env.RAZORPAY_CONFIGURED) {
    res.status(503).json({ error: "Razorpay is not configured." });
    return;
  }

  const orderId = String(req.body?.razorpay_order_id || "").trim();
  const paymentId = String(req.body?.razorpay_payment_id || "").trim();
  const signature = String(req.body?.razorpay_signature || "").trim();

  if (!orderId || !paymentId || !signature) {
    res.status(400).json({
      error:
        "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.",
    });
    return;
  }

  const expectedSig = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (!safeHexEqual(expectedSig, signature)) {
    res.status(400).json({ error: "Invalid Razorpay payment signature." });
    return;
  }

  const { data: orderRow, error: lookupErr } = await supabaseAdmin
    .from("payments")
    .select("user_id")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();

  if (lookupErr || !orderRow) {
    res.status(404).json({ error: "Payment order not found." });
    return;
  }

  if (orderRow.user_id !== req.user!.id) {
    res.status(403).json({ error: "Order does not belong to this account." });
    return;
  }

  const { data, error } = await supabaseAdmin.rpc("complete_razorpay_order", {
    p_order_id: orderId,
    p_payment_id: paymentId,
    p_signature: signature,
  });

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  const row = Array.isArray(data) ? data[0] : data;

  res.json({
    ok: true,
    alreadyProcessed: Boolean(row?.already_processed),
    planTier: row?.new_plan_tier || "pro",
    cleanCredits: Number(row?.new_clean_credits ?? 0),
    watermarkedCredits: Number(row?.new_watermarked_credits ?? 0),
    exportCredits: Number(row?.new_export_credits ?? 0),
    draftSlots: Number(row?.new_draft_slots ?? 2),
  });
});

// Backup Razorpay webhook
billingRouter.post("/webhook", async (req: RawBodyRequest, res) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    res.status(503).json({ error: "Webhook secret not configured." });
    return;
  }

  const receivedSig = String(req.headers["x-razorpay-signature"] || "").trim();
  if (!receivedSig || !req.rawBody) {
    res.status(400).json({ error: "Missing webhook signature or payload." });
    return;
  }

  const expectedSig = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(req.rawBody)
    .digest("hex");

  if (!safeHexEqual(expectedSig, receivedSig)) {
    res.status(400).json({ error: "Invalid webhook signature." });
    return;
  }

  const event = String(req.body?.event || "");
  if (event === "payment.captured" || event === "order.paid") {
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderEntity = req.body?.payload?.order?.entity;
    const orderId = String(
      paymentEntity?.order_id || orderEntity?.id || "",
    ).trim();
    const paymentId = String(paymentEntity?.id || "").trim();

    if (orderId && paymentId) {
      const { error } = await supabaseAdmin.rpc("complete_razorpay_order", {
        p_order_id: orderId,
        p_payment_id: paymentId,
        p_signature: null,
      });

      if (error) {
        console.error("[billing webhook] Fulfillment error:", error.message);
        res.status(500).json({ error: error.message });
        return;
      }
    }
  }

  res.json({ ok: true });
});
