/**
 * Base email layout for Knockout Training.
 * Follows premium dark athletic branding with Championship Red (#E31B23) accents.
 */

export const BRAND_CONFIG = {
  name: 'KNOCKOUT TRAINING',
  tagline: 'TRAIN HARD. STAY STRONG. NEVER BACK DOWN.',
  address: 'Near SAGE University, Indore, Madhya Pradesh',
  supportEmail: 'contact@knockouttraining.com',
  primaryColor: '#E31B23',
  darkBg: '#0D0D0D',
  cardBg: '#161616',
  textColor: '#FFFFFF',
  textMuted: '#A0A0A0',
  borderColor: '#2A2A2A',
};

export const wrapHtml = ({ title, preheader = '', contentHtml, actionUrl = '', actionText = '' }) => {
  const ctaButton = actionUrl && actionText ? `
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 28px; margin-bottom: 28px;">
      <tr>
        <td align="center">
          <a href="${actionUrl}" target="_blank" style="display: inline-block; background-color: ${BRAND_CONFIG.primaryColor}; color: #FFFFFF; font-family: 'Montserrat', 'Helvetica Neue', Arial, sans-serif; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; text-decoration: none; padding: 14px 32px; border-radius: 4px; border: 1px solid ${BRAND_CONFIG.primaryColor};">
            ${actionText}
          </a>
        </td>
      </tr>
    </table>
  ` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { margin: 0; padding: 0; background-color: ${BRAND_CONFIG.darkBg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${BRAND_CONFIG.textColor}; }
    table { border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; }
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; padding: 16px !important; }
      .content-card { padding: 20px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${BRAND_CONFIG.darkBg};">
  ${preheader ? `<div style="display: none; max-height: 0px; overflow: hidden; font-size: 1px; line-height: 1px; color: ${BRAND_CONFIG.darkBg};">${preheader}</div>` : ''}
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: ${BRAND_CONFIG.darkBg};">
    <tr>
      <td align="center" style="padding: 32px 16px;">
        <table border="0" cellpadding="0" cellspacing="0" width="600" class="container" style="max-width: 600px; width: 100%;">
          <!-- Header Bar -->
          <tr>
            <td style="padding-bottom: 24px; text-align: center; border-bottom: 2px solid ${BRAND_CONFIG.primaryColor};">
              <div style="font-family: 'Montserrat', 'Helvetica Neue', Arial, sans-serif; font-size: 26px; font-weight: 900; letter-spacing: 3px; color: #FFFFFF; text-transform: uppercase;">
                KNOCKOUT <span style="color: ${BRAND_CONFIG.primaryColor};">TRAINING</span>
              </div>
              <div style="font-size: 10px; font-weight: 700; letter-spacing: 2px; color: ${BRAND_CONFIG.textMuted}; text-transform: uppercase; margin-top: 6px;">
                ${BRAND_CONFIG.tagline}
              </div>
            </td>
          </tr>

          <!-- Main Content Card -->
          <tr>
            <td style="padding-top: 24px;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" class="content-card" style="background-color: ${BRAND_CONFIG.cardBg}; border: 1px solid ${BRAND_CONFIG.borderColor}; border-radius: 6px; padding: 32px;">
                <tr>
                  <td>
                    <h1 style="margin: 0 0 16px 0; font-family: 'Montserrat', 'Helvetica Neue', Arial, sans-serif; font-size: 20px; font-weight: 800; color: #FFFFFF; letter-spacing: 1px; text-transform: uppercase;">
                      ${title}
                    </h1>
                    <div style="font-size: 15px; line-height: 24px; color: #DDDDDD;">
                      ${contentHtml}
                    </div>
                    ${ctaButton}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top: 28px; text-align: center; color: ${BRAND_CONFIG.textMuted}; font-size: 12px; line-height: 18px;">
              <p style="margin: 0 0 6px 0; font-weight: 600; color: #CCCCCC;">
                ${BRAND_CONFIG.name} — Combat & Athletic Club
              </p>
              <p style="margin: 0 0 8px 0;">
                Facility: ${BRAND_CONFIG.address}
              </p>
              <p style="margin: 0 0 12px 0;">
                Questions or support? Reach us at <a href="mailto:${BRAND_CONFIG.supportEmail}" style="color: ${BRAND_CONFIG.primaryColor}; text-decoration: none;">${BRAND_CONFIG.supportEmail}</a>
              </p>
              <p style="margin: 0; font-size: 11px; color: #666666;">
                &copy; ${new Date().getFullYear()} ${BRAND_CONFIG.name}. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

export const wrapText = ({ title, contentText, actionUrl = '', actionText = '' }) => {
  const parts = [
    `=== ${BRAND_CONFIG.name} ===`,
    BRAND_CONFIG.tagline,
    '----------------------------------------',
    title.toUpperCase(),
    '----------------------------------------',
    '',
    contentText,
  ];

  if (actionUrl && actionText) {
    parts.push('');
    parts.push(`${actionText}: ${actionUrl}`);
  }

  parts.push('');
  parts.push('----------------------------------------');
  parts.push(`Facility: ${BRAND_CONFIG.address}`);
  parts.push(`Support: ${BRAND_CONFIG.supportEmail}`);
  parts.push(`(c) ${new Date().getFullYear()} ${BRAND_CONFIG.name}`);

  return parts.join('\n');
};
