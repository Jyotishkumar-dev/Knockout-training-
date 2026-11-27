import {
  sendEmailResend,
  getResendClient,
  setCustomResendClient,
  resetResendClient,
  checkResendConfig,
} from './providers/resendProvider.js';
import {
  sendEmailGmail,
  getGmailTransport,
  setCustomGmailTransport,
  resetGmailTransport,
  checkGmailConfig,
  verifyGmailConnection,
} from './providers/gmailProvider.js';

let mockActiveProvider = null;
let providerDiagnosticsLogged = false;

/**
 * Returns the currently active email provider.
 * Supported values: 'gmail' | 'resend' | 'disabled'
 */
export const getActiveProvider = () => {
  if (mockActiveProvider) {
    return mockActiveProvider;
  }

  const raw = (process.env.EMAIL_PROVIDER || '').toLowerCase().trim();
  if (raw === 'gmail') return 'gmail';
  if (raw === 'resend') return 'resend';
  if (raw === 'disabled') return 'disabled';

  // Safe fallback default
  if (process.env.GMAIL_USER && !process.env.RESEND_API_KEY) {
    return 'gmail';
  }
  return 'resend';
};

/**
 * Override active provider (for unit and integration tests).
 */
export const setMockActiveProvider = (provider) => {
  mockActiveProvider = provider;
};

export const resetMockActiveProvider = () => {
  mockActiveProvider = null;
  providerDiagnosticsLogged = false;
};

/**
 * Returns complete provider configuration and diagnostic details.
 */
export const getProviderDiagnostics = () => {
  const provider = getActiveProvider();
  const workerPaused = (process.env.EMAIL_WORKER_PAUSED || '').toLowerCase().trim() === 'true';

  let details = {};
  if (provider === 'gmail') {
    details = checkGmailConfig();
  } else if (provider === 'resend') {
    details = checkResendConfig();
  } else {
    details = {
      isConfigured: true,
      sender: process.env.EMAIL_FROM || 'Knockout Training (Sending Disabled)',
      status: 'disabled',
      details: 'Email dispatch is explicitly disabled via EMAIL_PROVIDER=disabled. Queue jobs will be safely preserved.',
    };
  }

  return {
    activeProvider: provider,
    configured: details.isConfigured,
    sender: details.sender,
    status: workerPaused ? 'paused' : details.status,
    workerPaused,
    details: workerPaused
      ? `Email worker is PAUSED (EMAIL_WORKER_PAUSED=true). Queued jobs are preserved safely without sending. (${details.details})`
      : details.details,
    availableProviders: ['gmail', 'resend', 'disabled'],
  };
};

/**
 * Diagnostic logger to verify active provider configuration on boot.
 */
export const logProviderDiagnostics = () => {
  if (providerDiagnosticsLogged) return;
  providerDiagnosticsLogged = true;

  const diag = getProviderDiagnostics();
  if (diag.activeProvider === 'disabled') {
    console.log('[EmailService] Provider: DISABLED. Notifications will be queued without network dispatch.');
  } else if (diag.activeProvider === 'gmail') {
    if (diag.configured) {
      console.log(`[EmailService] Active Provider: GMAIL SMTP (${diag.sender}).`);
    } else {
      console.warn('[EmailService] Active Provider: GMAIL SMTP — Warning: GMAIL_USER or GMAIL_APP_PASSWORD is missing.');
    }
  } else if (diag.activeProvider === 'resend') {
    if (!diag.configured) {
      console.warn('[EmailService] Active Provider: RESEND — Warning: RESEND_API_KEY is not configured.');
    } else if (diag.status === 'sandbox') {
      console.log('[EmailService] Active Provider: RESEND (Sandbox: onboarding@resend.dev). Deliveries restricted to account owner.');
    } else {
      console.log(`[EmailService] Active Provider: RESEND (Custom Domain: ${diag.sender}).`);
    }
  }
};

/**
 * Performs safe live connection check for active provider.
 * Does not send emails.
 */
export const verifyActiveProviderConnection = async () => {
  const provider = getActiveProvider();

  if (provider === 'disabled') {
    return {
      success: true,
      provider: 'disabled',
      status: 'disabled',
      message: 'Email dispatch is disabled via EMAIL_PROVIDER=disabled',
    };
  }

  if (provider === 'gmail') {
    const result = await verifyGmailConnection();
    return {
      ...result,
      provider: 'gmail',
    };
  }

  // Resend
  const resendInfo = checkResendConfig();
  return {
    success: resendInfo.isConfigured,
    provider: 'resend',
    status: resendInfo.status,
    message: resendInfo.details,
  };
};

/**
 * Unified sendEmail entrypoint.
 * Delegates to the active provider (Gmail SMTP, Resend, or Disabled).
 *
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Subject line
 * @param {string} options.html - HTML body
 * @param {string} options.text - Plain text body
 * @param {string} [options.idempotencyKey] - Optional unique key for Resend idempotency
 * @param {string} [options.from] - Optional sender override
 * @returns {Promise<{ success: boolean, id?: string, skipped?: boolean, error?: string, provider?: string }>}
 */
export const sendEmail = async ({
  to,
  subject,
  html,
  text,
  idempotencyKey,
  from,
}) => {
  logProviderDiagnostics();
  const provider = getActiveProvider();

  if (provider === 'disabled') {
    return {
      success: false,
      skipped: true,
      error: 'Email delivery is disabled via EMAIL_PROVIDER=disabled',
      provider: 'disabled',
    };
  }

  if (provider === 'gmail') {
    return sendEmailGmail({
      to,
      subject,
      html,
      text,
      from,
    });
  }

  // Default: resend
  return sendEmailResend({
    to,
    subject,
    html,
    text,
    idempotencyKey,
    from,
  });
};

// Re-export provider-specific utilities for testing & backward compatibility
export {
  getResendClient,
  setCustomResendClient,
  resetResendClient,
  getGmailTransport,
  setCustomGmailTransport,
  resetGmailTransport,
  verifyGmailConnection,
};

// Legacy sender config helper
export const getSenderConfig = () => {
  const diag = getProviderDiagnostics();
  const isDevSandbox = diag.status === 'sandbox';
  return {
    from: diag.sender,
    isConfigured: diag.configured,
    isDevSandbox,
    domainType: isDevSandbox ? 'resend_sandbox' : diag.activeProvider === 'gmail' ? 'gmail_smtp' : 'custom_domain',
    isProductionReady: diag.configured && !isDevSandbox && diag.activeProvider !== 'disabled',
    provider: diag.activeProvider,
  };
};

export const logSenderDiagnostics = logProviderDiagnostics;
