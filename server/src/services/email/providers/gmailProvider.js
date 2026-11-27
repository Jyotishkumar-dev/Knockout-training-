import nodemailer from 'nodemailer';

let customTransport = null;
let warnMissingConfigLogged = false;

/**
 * Returns formatted Knockout Training sender identity for Gmail.
 */
export const getGmailSender = (customFrom = null) => {
  const gmailUser = (process.env.GMAIL_USER || '').trim();

  if (customFrom && customFrom.trim()) {
    return customFrom.trim();
  }

  const envFrom = (process.env.EMAIL_FROM || '').trim();
  if (envFrom && envFrom.includes('@')) {
    return envFrom;
  }

  if (gmailUser) {
    return `"Knockout Training" <${gmailUser}>`;
  }

  return 'Knockout Training <knockouttraining.notifications@gmail.com>';
};

/**
 * Returns active Nodemailer transport instance.
 */
export const getGmailTransport = () => {
  if (customTransport) {
    return customTransport;
  }

  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').trim();

  if (!user || !pass) {
    if (!warnMissingConfigLogged) {
      console.warn('[GmailProvider] GMAIL_USER or GMAIL_APP_PASSWORD is not configured. Gmail SMTP dispatch will be skipped.');
      warnMissingConfigLogged = true;
    }
    return null;
  }

  const port = parseInt(process.env.GMAIL_SMTP_PORT, 10) || 465;
  const secure = process.env.GMAIL_SMTP_SECURE !== undefined
    ? process.env.GMAIL_SMTP_SECURE === 'true'
    : port === 465;

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port,
    secure,
    auth: {
      user,
      pass,
    },
    connectionTimeout: 10000, // 10s connection timeout
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
};

export const setCustomGmailTransport = (transport) => {
  customTransport = transport;
};

export const resetGmailTransport = () => {
  customTransport = null;
  warnMissingConfigLogged = false;
};

/**
 * Check Gmail configuration status.
 */
export const checkGmailConfig = () => {
  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const isConfigured = Boolean(user && pass);

  return {
    isConfigured,
    sender: getGmailSender(),
    user: user ? `${user.slice(0, 3)}***@gmail.com` : null,
    status: !isConfigured ? 'unconfigured' : 'configured',
    details: !isConfigured
      ? 'GMAIL_USER or GMAIL_APP_PASSWORD environment variable is missing'
      : 'Gmail SMTP credentials configured (smtp.gmail.com)',
  };
};

/**
 * Verifies Gmail SMTP connection and credentials using transport.verify().
 * Does NOT send an email. Never leaks credentials.
 */
export const verifyGmailConnection = async () => {
  const transport = getGmailTransport();
  if (!transport) {
    return {
      success: false,
      status: 'unconfigured',
      message: 'Gmail credentials not configured (GMAIL_USER / GMAIL_APP_PASSWORD missing)',
    };
  }

  try {
    await transport.verify();
    return {
      success: true,
      status: 'verified',
      message: 'Gmail SMTP authentication verified successfully (smtp.gmail.com)',
    };
  } catch (err) {
    // Sanitize any sensitive details from SMTP error
    let sanitized = err.message || 'SMTP verification failed';
    if (err.code === 'EAUTH') {
      sanitized = 'Gmail SMTP Authentication failed. Check GMAIL_USER and Google App Password (ensure 2FA & App Password are used).';
    } else if (err.code === 'ETIMEDOUT' || err.code === 'ESOCKET') {
      sanitized = 'Gmail SMTP connection timed out. Check outbound firewall/hosting network rules on SMTP ports 465/587.';
    } else if (err.code === 'ECONNREFUSED') {
      sanitized = 'Gmail SMTP connection refused by server.';
    }

    return {
      success: false,
      status: 'auth_failed',
      code: err.code,
      message: sanitized,
    };
  }
};

/**
 * Dispatch an email through Gmail SMTP.
 */
export const sendEmailGmail = async ({
  to,
  subject,
  html,
  text,
  from,
}) => {
  const transport = getGmailTransport();
  const sender = getGmailSender(from);

  if (!transport) {
    return {
      success: false,
      skipped: true,
      error: 'Gmail SMTP is not configured (GMAIL_USER or GMAIL_APP_PASSWORD missing)',
      provider: 'gmail',
    };
  }

  try {
    const mailOptions = {
      from: sender,
      to,
      subject,
      html,
      text,
    };

    const info = await transport.sendMail(mailOptions);

    return {
      success: true,
      id: info.messageId || `gmail_${Date.now()}`,
      provider: 'gmail',
    };
  } catch (err) {
    let sanitizedError = err.message || 'Failed to send email via Gmail SMTP';
    if (err.code === 'EAUTH') {
      sanitizedError = 'Gmail SMTP authentication failed: Invalid Google account or App Password';
    } else if (err.code === 'ETIMEDOUT') {
      sanitizedError = 'Gmail SMTP connection timed out';
    } else if (err.code === 'ECONNREFUSED') {
      sanitizedError = 'Gmail SMTP connection refused';
    }

    // Strip any possible password substrings
    const appPass = process.env.GMAIL_APP_PASSWORD;
    if (appPass && appPass.length > 4) {
      sanitizedError = sanitizedError.split(appPass).join('[REDACTED]');
    }

    return {
      success: false,
      error: sanitizedError,
      code: err.code,
      provider: 'gmail',
    };
  }
};
