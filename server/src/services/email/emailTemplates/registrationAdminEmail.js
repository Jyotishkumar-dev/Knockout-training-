import { wrapHtml, wrapText } from './baseTemplate.js';

export const generateRegistrationAdminEmail = ({
  userName,
  userEmail,
  registeredAt = new Date(),
  appBaseUrl = 'http://localhost:5173',
}) => {
  const adminUrl = `${appBaseUrl}/admin`;
  const subject = `[Admin Alert] New Athlete Registration: ${userName || userEmail}`;
  const formattedDate = new Date(registeredAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const contentHtml = `
    <p style="margin-top: 0;">A new athlete profile has been registered in the system.</p>
    
    <table border="0" cellpadding="8" cellspacing="0" width="100%" style="background-color: #1F1F1F; border: 1px solid #2A2A2A; border-radius: 4px; margin: 20px 0; font-size: 14px;">
      <tr>
        <td style="color: #A0A0A0; width: 35%; border-bottom: 1px solid #2A2A2A;">Athlete Name:</td>
        <td style="color: #FFFFFF; font-weight: 600; border-bottom: 1px solid #2A2A2A;">${userName || 'N/A'}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Email Address:</td>
        <td style="color: #FFFFFF; font-weight: 600; border-bottom: 1px solid #2A2A2A;">${userEmail}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0;">Registration Time:</td>
        <td style="color: #FFFFFF;">${formattedDate} (IST)</td>
      </tr>
    </table>

    <p style="color: #A0A0A0; font-size: 13px; margin-bottom: 0;">You can inspect full athlete records, order activity, and membership statuses directly from the Admin Portal.</p>
  `;

  const contentText = `
[ADMIN ALERT] New Athlete Registration

Athlete Name: ${userName || 'N/A'}
Email Address: ${userEmail}
Registration Time: ${formattedDate} (IST)

Inspect profile in Admin Portal: ${adminUrl}
  `.trim();

  return {
    subject,
    html: wrapHtml({
      title: 'NEW ATHLETE REGISTRATION',
      preheader: `New athlete registered: ${userEmail}`,
      contentHtml,
      actionUrl: adminUrl,
      actionText: 'OPEN ADMIN CONSOLE',
    }),
    text: wrapText({
      title: 'NEW ATHLETE REGISTRATION',
      contentText,
      actionUrl: adminUrl,
      actionText: 'Open Admin Console',
    }),
  };
};
