import { wrapHtml, wrapText } from './baseTemplate.js';

export const generateMembershipAdminEmail = ({
  userName,
  userEmail,
  planName,
  amount,
  orderId,
  paymentId,
  startDate,
  endDate,
  appBaseUrl = 'http://localhost:5173',
}) => {
  const adminUrl = `${appBaseUrl}/admin`;

  const formatIST = (d) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formattedAmount = typeof amount === 'number'
    ? `₹${amount.toLocaleString('en-IN')}`
    : `₹${amount}`;

  const subject = `[Revenue Alert] New Membership Purchase: ${planName} (${formattedAmount})`;

  const contentHtml = `
    <p style="margin-top: 0;">A new membership purchase has been captured and activated.</p>
    
    <table border="0" cellpadding="8" cellspacing="0" width="100%" style="background-color: #1F1F1F; border: 1px solid #2A2A2A; border-radius: 4px; margin: 20px 0; font-size: 14px;">
      <tr>
        <td style="color: #A0A0A0; width: 40%; border-bottom: 1px solid #2A2A2A;">Athlete:</td>
        <td style="color: #FFFFFF; font-weight: 600; border-bottom: 1px solid #2A2A2A;">${userName || 'N/A'} (${userEmail})</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Plan:</td>
        <td style="color: #FFFFFF; font-weight: 700; border-bottom: 1px solid #2A2A2A;">${planName}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Revenue Captured:</td>
        <td style="color: #22C55E; font-weight: 800; border-bottom: 1px solid #2A2A2A; font-size: 15px;">${formattedAmount}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Validity Range:</td>
        <td style="color: #CCCCCC; border-bottom: 1px solid #2A2A2A;">${formatIST(startDate)} &rarr; ${formatIST(endDate)}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Razorpay Payment ID:</td>
        <td style="color: #CCCCCC; font-family: monospace; font-size: 13px; border-bottom: 1px solid #2A2A2A;">${paymentId || 'N/A'}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0;">Order ID:</td>
        <td style="color: #CCCCCC; font-family: monospace; font-size: 13px;">${orderId || 'N/A'}</td>
      </tr>
    </table>

    <p style="color: #A0A0A0; font-size: 13px; margin-bottom: 0;">Financial metrics, order status, and athlete active roster updated automatically.</p>
  `;

  const contentText = `
[REVENUE ALERT] New Membership Purchase

Athlete: ${userName || 'N/A'} (${userEmail})
Plan: ${planName}
Amount: ${formattedAmount}
Validity: ${formatIST(startDate)} to ${formatIST(endDate)}
Payment ID: ${paymentId || 'N/A'}
Order ID: ${orderId || 'N/A'}

View transaction on Admin Portal: ${adminUrl}
  `.trim();

  return {
    subject,
    html: wrapHtml({
      title: 'REVENUE CAPTURED',
      preheader: `New purchase: ${planName} by ${userEmail}`,
      contentHtml,
      actionUrl: adminUrl,
      actionText: 'INSPECT IN ADMIN PORTAL',
    }),
    text: wrapText({
      title: 'REVENUE CAPTURED',
      contentText,
      actionUrl: adminUrl,
      actionText: 'Inspect in Admin Portal',
    }),
  };
};
