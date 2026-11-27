import { Resend } from 'resend';

let customClient = null;
let warnMissingKeyLogged = false;

/**
 * Returns the active Resend client instance.
 * Allows overriding with a custom/mock client during tests.
 */
export const getResendClient = () => {
  if (customClient) {
    return customClient;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 're_your_resend_api_key') {
    if (!warnMissingKeyLogged) {
      console.warn('[EmailService] RESEND_API_KEY is not configured or uses placeholder. Email sending will be simulated/skipped.');
      warnMissingKeyLogged = true;
    }
    return null;
  }

  return new Resend(apiKey.trim());
};

/**
 * Set a custom/mock Resend client (used by automated tests).
 */
export const setCustomResendClient = (client) => {
  customClient = client;
};

/**
 * Reset client back to default environment instance.
 */
export const resetResendClient = () => {
  customClient = null;
  warnMissingKeyLogged = false;
};

/**
 * Low-level function to send an email via Resend.
 *
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Subject line
 * @param {string} options.html - HTML body
 * @param {string} options.text - Plain text body
 * @param {string} [options.idempotencyKey] - Optional unique key for Resend HTTP header
 * @param {string} [options.from] - Sender address
 * @returns {Promise<{ success: boolean, id?: string, skipped?: boolean, error?: string }>}
 */
export const sendEmail = async ({
  to,
  subject,
  html,
  text,
  idempotencyKey,
  from,
}) => {
  const client = getResendClient();
  const sender = from || process.env.EMAIL_FROM || 'Knockout Training <onboarding@resend.dev>';

  if (!client) {
    return {
      success: false,
      skipped: true,
      error: 'RESEND_API_KEY is not configured',
    };
  }

  try {
    const payload = {
      from: sender,
      to,
      subject,
      html,
      text,
    };

    // If an idempotency key is provided, pass via headers
    const requestOptions = {};
    if (idempotencyKey) {
      requestOptions.headers = {
        'Idempotency-Key': idempotencyKey,
      };
    }

    const response = await client.emails.send(payload, requestOptions);

    if (response.error) {
      const errMessage = response.error.message || JSON.stringify(response.error);
      return {
        success: false,
        error: errMessage,
        name: response.error.name,
      };
    }

    return {
      success: true,
      id: response.data?.id,
    };
  } catch (err) {
    return {
      success: false,
      error: err.message || 'Failed to send email via Resend',
      status: err.status || err.statusCode,
    };
  }
};
