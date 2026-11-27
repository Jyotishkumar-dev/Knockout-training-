/**
 * Base email layout for Knockout Training.
 * Follows premium dark athletic branding with Championship Red (#E31B23) accents.
 */

export const getBrandConfig = () => ({
  name: 'KNOCKOUT TRAINING',
  tagline: 'TRAIN HARD. STAY STRONG. NEVER BACK DOWN.',
  address: process.env.EMAIL_BUSINESS_ADDRESS || 'Near SAGE University, Indore, Madhya Pradesh',
  supportEmail: process.env.EMAIL_SUPPORT_ADDRESS || 'contact@knockouttraining.com',
  supportPhone: process.env.EMAIL_SUPPORT_PHONE || '',
  primaryColor: '#E31B23',
  darkBg: '#0D0D0D',
  cardBg: '#161616',
  textColor: '#FFFFFF',
  textMuted: '#A0A0A0',
  borderColor: '#2A2A2A',
});

export const BRAND_CONFIG = getBrandConfig();

export const wrapHtml = ({ title, preheader = '', contentHtml, actionUrl = '', actionText = '' }) => {
  const brand = getBrandConfig();

  const ctaButton = actionUrl && actionText ? `
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 28px; margin-bottom: 28px;">
      <tr>
        <td align="center">
          <a href="${actionUrl}" target="_blank" style="display: inline-block; background-color: ${brand.primaryColor}; color: #FFFFFF; font-family: 'Montserrat', 'Helvetica Neue', Arial, sans-serif; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; text-decoration: none; padding: 14px 32px; border-radius: 4px; border: 1px solid ${brand.primaryColor};">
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
    body { margin: 0; padding: 0; background-color: ${brand.darkBg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${brand.textColor}; }
    table { border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; }
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; padding: 16px !important; }
      .content-card { padding: 20px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${brand.darkBg};">
  ${preheader ? `<div style="display: none; max-height: 0px; overflow: hidden; font-size: 1px; line-height: 1px; color: ${brand.darkBg};">${preheader}</div>` : ''}
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: ${brand.darkBg};">
    <tr>
      <td align="center" style="padding: 32px 16px;">
        <table border="0" cellpadding="0" cellspacing="0" width="600" class="container" style="max-width: 600px; width: 100%;">
          <!-- Header Bar -->
          <tr>
            <td style="padding-bottom: 24px; text-align: center; border-bottom: 2px solid ${brand.primaryColor};">
              <div style="font-family: 'Montserrat', 'Helvetica Neue', Arial, sans-serif; font-size: 26px; font-weight: 900; letter-spacing: 3px; color: #FFFFFF; text-transform: uppercase;">
                KNOCKOUT <span style="color: ${brand.primaryColor};">TRAINING</span>
              </div>
              <div style="font-size: 10px; font-weight: 700; letter-spacing: 2px; color: ${brand.textMuted}; text-transform: uppercase; margin-top: 6px;">
                ${brand.tagline}
              </div>
            </td>
          </tr>

          <!-- Main Content Card -->
          <tr>
            <td style="padding-top: 24px;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" class="content-card" style="background-color: ${brand.cardBg}; border: 1px solid ${brand.borderColor}; border-radius: 6px; padding: 32px;">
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
            <td style="padding-top: 28px; text-align: center; color: ${brand.textMuted}; font-size: 12px; line-height: 18px;">
              <p style="margin: 0 0 6px 0; font-weight: 600; color: #CCCCCC;">
                ${brand.name} — Combat & Athletic Club
              </p>
              ${brand.address ? `<p style="margin: 0 0 8px 0;">Facility: ${brand.address}</p>` : ''}
              ${brand.supportEmail ? `
              <p style="margin: 0 0 12px 0;">
                Questions or support? Reach us at <a href="mailto:${brand.supportEmail}" style="color: ${brand.primaryColor}; text-decoration: none;">${brand.supportEmail}</a>
                ${brand.supportPhone ? ` &bull; Tel: <a href="tel:${brand.supportPhone}" style="color: #CCCCCC; text-decoration: none;">${brand.supportPhone}</a>` : ''}
              </p>` : ''}
              <p style="margin: 0; font-size: 11px; color: #666666;">
                &copy; ${new Date().getFullYear()} ${brand.name}. All rights reserved.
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
  const brand = getBrandConfig();

  const parts = [
    `=== ${brand.name} ===`,
    brand.tagline,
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
  if (brand.address) parts.push(`Facility: ${brand.address}`);
  if (brand.supportEmail) parts.push(`Support: ${brand.supportEmail}`);
  if (brand.supportPhone) parts.push(`Phone: ${brand.supportPhone}`);
  parts.push(`(c) ${new Date().getFullYear()} ${brand.name}`);

  return parts.join('\n');
};
