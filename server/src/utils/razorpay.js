import Razorpay from 'razorpay';
import crypto from 'crypto';

let razorpayInstance = null;
let customClientOverride = null;

/**
 * Sets a custom or mock Razorpay client globally (ideal for automated test suites)
 */
export function setCustomRazorpayClient(client) {
  customClientOverride = client;
}

/**
 * Returns a singleton Razorpay client instance initialized from environment variables.
 * Allows passing an optional mock client for automated testing.
 */
export function getRazorpayClient(customClient = null) {
  if (customClient) {
    return customClient;
  }
  if (customClientOverride) {
    return customClientOverride;
  }
  if (!razorpayInstance) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error(
        'Razorpay configuration missing: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be defined'
      );
    }

    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
  return razorpayInstance;
}

/**
 * Reset instance (useful for unit testing with different credentials)
 */
export function resetRazorpayClient() {
  razorpayInstance = null;
  customClientOverride = null;
}

/**
 * Cryptographically verifies Razorpay Checkout payment signature using timing-safe comparison.
 *
 * Formula: HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, secret)
 *
 * @param {object} params
 * @param {string} params.orderId - Razorpay order ID (e.g. order_...)
 * @param {string} params.paymentId - Razorpay payment ID (e.g. pay_...)
 * @param {string} params.signature - Razorpay signature hex string from checkout
 * @param {string} [params.secret] - Key secret (defaults to process.env.RAZORPAY_KEY_SECRET)
 * @returns {boolean} True if signature is cryptographically valid
 */
export function verifyPaymentSignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature) {
    return false;
  }

  const keySecret = secret || process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    throw new Error('Razorpay key secret is not configured for signature verification');
  }

  const payload = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(payload)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Cryptographically verifies Razorpay Webhook signature using raw request body.
 *
 * Formula: HMAC_SHA256(rawBody, webhookSecret)
 *
 * @param {object} params
 * @param {string|Buffer} params.rawBody - Raw unparsed request body string/buffer
 * @param {string} params.signature - Signature from 'x-razorpay-signature' header
 * @param {string} [params.webhookSecret] - Webhook secret (defaults to process.env.RAZORPAY_WEBHOOK_SECRET)
 * @returns {boolean} True if signature is cryptographically valid
 */
export function verifyWebhookSignature({ rawBody, signature, webhookSecret }) {
  if (!rawBody || !signature) {
    return false;
  }

  const secret = webhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error('Razorpay webhook secret is not configured for signature verification');
  }

  const bodyBuffer = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody, 'utf8');

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(bodyBuffer)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export default {
  getRazorpayClient,
  resetRazorpayClient,
  verifyPaymentSignature,
  verifyWebhookSignature,
};
