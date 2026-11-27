import { Resend } from 'resend';

let customResendClient = null;
let warnMissingKeyLogged = false;

/**
 * Returns active Resend client or null if not configured.
 */
export const getResendClient = () => {
  if (customResendClient) {
    return customResendClient;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 're_your_resend_api_key') {
    if (!warnMissingKeyLogged) {
      console.warn('[ResendProvider] RESEND_API_KEY is not configured or uses placeholder. Email sending will be skipped.');
      warnMissingKeyLogged = true;
    }
    return null;
  }

  return new Resend(apiKey.trim());
};

export const setCustomResendClient = (client) => {
  customResendClient = client;
};

export const resetResendClient = () => {
  customResendClient = null;
  warnMissingKeyLogged = false;
};

/**
 * Check Resend configuration status.
 */
export const checkResendConfig = () => {
  const apiKey = process.env.RESEND_API_KEY;
  const isConfigured = Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 're_your_resend_api_key');
  const configuredFrom = process.env.RESEND_FROM || process.env.EMAIL_FROM || 'Knockout Training <onboarding@resend.dev>';
  const isSandbox = configuredFrom.includes('resend.dev');

  return {
    isConfigured,
    sender: configuredFrom,
    isSandbox,
    status: !isConfigured ? 'unconfigured' : isSandbox ? 'sandbox' : 'ready',
    details: !isConfigured
      ? 'RESEND_API_KEY is missing or empty'
      : isSandbox
      ? 'Resend sandbox active (onboarding@resend.dev) — deliveries restricted to account owner'
      : 'Custom domain verified and ready',
  };
};

/**
 * Dispatch an email through Resend API.
 */
export const sendEmailResend = async ({
  to,
  subject,
  html,
  text,
  idempotencyKey,
  from,
}) => {
  const client = getResendClient();
  const sender = from || process.env.RESEND_FROM || process.env.EMAIL_FROM || 'Knockout Training <onboarding@resend.dev>';

  if (!client) {
    return {
      success: false,
      skipped: true,
      error: 'RESEND_API_KEY is not configured',
      provider: 'resend',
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
        provider: 'resend',
      };
    }

    return {
      success: true,
      id: response.data?.id,
      provider: 'resend',
    };
  } catch (err) {
    const safeError = (err.message || 'Failed to send email via Resend').replace(
      /re_[a-zA-Z0-9_\-]+/g,
      're_REDACTED'
    );
    return {
      success: false,
      error: safeError,
      status: err.status || err.statusCode,
      provider: 'resend',
    };
  }
};
