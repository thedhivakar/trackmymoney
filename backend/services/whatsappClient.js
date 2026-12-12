import { createHmac, timingSafeEqual } from "node:crypto";

const GRAPH_VERSION = process.env.WHATSAPP_GRAPH_VERSION || "v21.0";

export const normalizePhone = (value) => {
    if (!value) return "";
    const digits = String(value).replace(/\D/g, "");
    return digits.replace(/^0+/, "");
};

export const lastTenDigits = (value) => {
    const digits = normalizePhone(value);
    return digits.length > 10 ? digits.slice(-10) : digits;
};

export const phoneMatches = (a, b) => {
    const left = lastTenDigits(a);
    const right = lastTenDigits(b);
    return Boolean(left) && left === right;
};

export const maskPhone = (value) => {
    const digits = normalizePhone(value);
    if (!digits) return "";
    if (digits.length <= 4) return digits;
    return `${"\u2022".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
};

export const isWhatsAppProviderConfigured = () =>
    Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

export const isWhatsAppSignatureRequired = () =>
    Boolean(process.env.WHATSAPP_APP_SECRET);

/**
 * Verifies the X-Hub-Signature-256 header Meta sends with webhook events.
 * When WHATSAPP_APP_SECRET is not configured, verification is skipped so
 * local development keeps working.
 */
export function verifyWebhookSignature(rawBody, signature) {
    const secret = process.env.WHATSAPP_APP_SECRET || "";
    if (!secret) return true;
    if (!rawBody || !signature) return false;

    const expected = `sha256=${createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex")}`;
    const expectedBuffer = Buffer.from(expected);
    const providedBuffer = Buffer.from(String(signature));
    if (expectedBuffer.length !== providedBuffer.length) return false;
    return timingSafeEqual(expectedBuffer, providedBuffer);
}

export const getWhatsAppConfig = () => ({
    configured: isWhatsAppProviderConfigured(),
    mode: isWhatsAppProviderConfigured() ? "live" : "mock",
    signatureRequired: isWhatsAppSignatureRequired(),
    webhookPath: "/api/whatsapp/webhook",
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || "trackmymoney-verify",
    graphVersion: GRAPH_VERSION,
});

/**
 * Sends a text message through the WhatsApp Cloud API when credentials
 * are present. Without credentials it logs the message and reports mock mode,
 * so the whole flow can be demonstrated locally.
 */
export async function sendWhatsAppMessage(to, body) {
    const recipient = normalizePhone(to);
    const text = String(body || "").trim();
    if (!recipient || !text) {
        return { delivered: false, mode: "invalid" };
    }

    if (!isWhatsAppProviderConfigured()) {
        console.log(
            `[whatsapp:mock] to=${maskPhone(recipient)} body=${text
                .replace(/\n/g, " ")
                .slice(0, 240)}`
        );
        return { delivered: false, mode: "mock" };
    }

    try {
        const response = await fetch(
            `https://graph.facebook.com/${GRAPH_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to: recipient,
                    type: "text",
                    text: { preview_url: false, body: text.slice(0, 4096) },
                }),
            }
        );

        if (!response.ok) {
            const detail = await response.text().catch(() => "");
            console.error(
                "WhatsApp send failed:",
                response.status,
                detail.slice(0, 300)
            );
            return { delivered: false, mode: "live" };
        }

        return { delivered: true, mode: "live" };
    } catch (error) {
        console.error("WhatsApp send error:", error?.message);
        return { delivered: false, mode: "live" };
    }
}
