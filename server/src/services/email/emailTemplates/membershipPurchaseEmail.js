import { wrapHtml, wrapText } from './baseTemplate.js';

export const generateMembershipPurchaseEmail = ({
  userName,
  userEmail,
  planName,
  planDuration,
  amount,
  orderId,
  paymentId,
  startDate,
  endDate,
  appBaseUrl = 'http://localhost:5173',
}) => {
  const displayName = userName || 'Athlete';
  const dashboardUrl = `${appBaseUrl}/dashboard`;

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

  const subject = `Payment Confirmed: Your ${planName} Membership is ACTIVE! 🥊`;

  const contentHtml = `
    <p style="margin-top: 0;">Salute, <strong>${displayName}</strong>.</p>
    <p>Your payment has been successfully processed and captured. Your official <strong>${planName}</strong> pass is now fully active.</p>

    <!-- Receipt Table -->
    <table border="0" cellpadding="10" cellspacing="0" width="100%" style="background-color: #1F1F1F; border: 1px solid #2A2A2A; border-radius: 4px; margin: 24px 0; font-size: 14px;">
      <tr>
        <td style="color: #A0A0A0; width: 40%; border-bottom: 1px solid #2A2A2A;">Membership Plan:</td>
        <td style="color: #FFFFFF; font-weight: 700; border-bottom: 1px solid #2A2A2A;">${planName}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Amount Paid:</td>
        <td style="color: #22C55E; font-weight: 800; border-bottom: 1px solid #2A2A2A; font-size: 16px;">${formattedAmount}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Active Period:</td>
        <td style="color: #FFFFFF; font-weight: 600; border-bottom: 1px solid #2A2A2A;">${formatIST(startDate)} &rarr; ${formatIST(endDate)}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Razorpay Payment ID:</td>
        <td style="color: #CCCCCC; font-family: monospace; font-size: 13px; border-bottom: 1px solid #2A2A2A;">${paymentId || 'N/A'}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0;">Order Reference:</td>
        <td style="color: #CCCCCC; font-family: monospace; font-size: 13px;">${orderId || 'N/A'}</td>
      </tr>
    </table>

    <div style="background-color: #162419; border: 1px solid #234E2E; border-left: 4px solid #22C55E; padding: 14px; border-radius: 4px; margin: 20px 0;">
      <p style="margin: 0; font-size: 13px; color: #D1FAE5; line-height: 20px;">
        <strong>FACILITY ACCESS UNLOCKED:</strong> Show your active digital membership badge on your dashboard when checking in at our reception desk.
      </p>
    </div>

    <p style="color: #A0A0A0; font-size: 14px; margin-bottom: 0;">Keep grinding and train without limits.</p>
  `;

  const contentText = `
Salute, ${displayName}!

Your payment has been successfully processed and captured. Your ${planName} membership is ACTIVE.

Receipt Details:
- Plan: ${planName}
- Amount Paid: ${formattedAmount}
- Active Validity: ${formatIST(startDate)} to ${formatIST(endDate)}
- Payment ID: ${paymentId || 'N/A'}
- Order Reference: ${orderId || 'N/A'}

Facility Access:
Show your active digital membership card from your Athlete Dashboard at the reception desk: ${dashboardUrl}

Train hard. Stay strong. Never back down.
  `.trim();

  return {
    subject,
    html: wrapHtml({
      title: 'MEMBERSHIP ACTIVATED',
      preheader: `Your ${planName} pass has been confirmed (${formattedAmount})`,
      contentHtml,
      actionUrl: dashboardUrl,
      actionText: 'VIEW ACTIVE PASS IN DASHBOARD',
    }),
    text: wrapText({
      title: 'MEMBERSHIP ACTIVATED',
      contentText,
      actionUrl: dashboardUrl,
      actionText: 'View Active Pass',
    }),
  };
};
