import { wrapHtml, wrapText } from './baseTemplate.js';

export const generateMembershipExpiryEmail = ({
  userName,
  userEmail,
  planName,
  endDate,
  daysRemaining,
  appBaseUrl = 'http://localhost:5173',
}) => {
  const displayName = userName || 'Athlete';
  const renewUrl = `${appBaseUrl}/membership`;

  const formatIST = (d) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  let urgencyTitle = '';
  let subject = '';
  let headline = '';
  let urgencyNote = '';

  if (daysRemaining <= 0) {
    subject = `URGENT: Your ${planName} Membership Expires TODAY! ⚠️`;
    urgencyTitle = 'MEMBERSHIP EXPIRES TODAY';
    headline = `Your <strong>${planName}</strong> pass expires today, <strong>${formatIST(endDate)}</strong>.`;
    urgencyNote = 'Your facility access and sparring floor permissions will expire at midnight tonight unless renewed.';
  } else if (daysRemaining <= 3) {
    subject = `Reminder: Only ${daysRemaining} Days Left on Your ${planName} Pass! 🥊`;
    urgencyTitle = 'ACTION REQUIRED: 3 DAYS LEFT';
    headline = `There are only <strong>${daysRemaining} days</strong> remaining on your <strong>${planName}</strong> membership.`;
    urgencyNote = 'Renew now to ensure zero disruption to your workout schedule, coaching sessions, and gym floor entry.';
  } else {
    subject = `Notice: Your ${planName} Pass Expires in ${daysRemaining} Days`;
    urgencyTitle = 'UPCOMING MEMBERSHIP EXPIRY';
    headline = `Your current <strong>${planName}</strong> membership will expire on <strong>${formatIST(endDate)}</strong> (${daysRemaining} days remaining).`;
    urgencyNote = 'Maintain your momentum and keep your streak alive by extending your pass ahead of time.';
  }

  const contentHtml = `
    <p style="margin-top: 0;">Salute, <strong>${displayName}</strong>.</p>
    <p>${headline}</p>

    <div style="background-color: #211616; border: 1px solid #4A1A1C; border-left: 4px solid #E31B23; padding: 14px 18px; margin: 20px 0; border-radius: 4px;">
      <p style="margin: 0; font-size: 14px; color: #FFA8A8; line-height: 22px;">
        ${urgencyNote}
      </p>
    </div>

    <table border="0" cellpadding="8" cellspacing="0" width="100%" style="background-color: #1F1F1F; border: 1px solid #2A2A2A; border-radius: 4px; margin: 20px 0; font-size: 14px;">
      <tr>
        <td style="color: #A0A0A0; width: 40%; border-bottom: 1px solid #2A2A2A;">Current Plan:</td>
        <td style="color: #FFFFFF; font-weight: 700; border-bottom: 1px solid #2A2A2A;">${planName}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0; border-bottom: 1px solid #2A2A2A;">Expiry Date:</td>
        <td style="color: #FF5555; font-weight: 700; border-bottom: 1px solid #2A2A2A;">${formatIST(endDate)}</td>
      </tr>
      <tr>
        <td style="color: #A0A0A0;">Days Remaining:</td>
        <td style="color: #FFFFFF; font-weight: 600;">${daysRemaining <= 0 ? 'Today (final hours)' : `${daysRemaining} day(s)`}</td>
      </tr>
    </table>

    <p style="color: #A0A0A0; font-size: 14px; margin-bottom: 0;">Don't let your discipline fade. Choose your renewal plan below.</p>
  `;

  const contentText = `
Salute, ${displayName}!

${headline.replace(/<[^>]+>/g, '')}
Expiry Date: ${formatIST(endDate)}
Days Remaining: ${daysRemaining}

${urgencyNote}

Renew your training membership now: ${renewUrl}

Train hard. Stay strong. Never back down.
  `.trim();

  return {
    subject,
    html: wrapHtml({
      title: urgencyTitle,
      preheader: subject,
      contentHtml,
      actionUrl: renewUrl,
      actionText: 'RENEW MEMBERSHIP NOW',
    }),
    text: wrapText({
      title: urgencyTitle,
      contentText,
      actionUrl: renewUrl,
      actionText: 'Renew Membership Now',
    }),
  };
};
