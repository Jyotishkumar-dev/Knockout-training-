import { wrapHtml, wrapText } from './baseTemplate.js';

export const generateWelcomeEmail = ({ name, email, appBaseUrl = 'http://localhost:5173' }) => {
  const displayName = name || 'Fighter';
  const dashboardUrl = `${appBaseUrl}/dashboard`;
  const plansUrl = `${appBaseUrl}/membership`;

  const subject = `Welcome to Knockout Training, ${displayName}! 🥊`;

  const contentHtml = `
    <p style="margin-top: 0;">Welcome to the camp, <strong>${displayName}</strong>.</p>
    <p>Your official athlete profile has been registered. You have taken the first step into world-class athletic conditioning, combat arts, and relentless physical conditioning.</p>
    
    <div style="background-color: #1F1F1F; border-left: 3px solid #E31B23; padding: 14px 18px; margin: 20px 0; border-radius: 2px;">
      <p style="margin: 0 0 6px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #A0A0A0; font-weight: 700;">Account Credentials</p>
      <p style="margin: 0; font-size: 15px; color: #FFFFFF;"><strong>Email:</strong> ${email}</p>
    </div>

    <p>What to do next:</p>
    <ul style="padding-left: 20px; margin-bottom: 20px; line-height: 24px;">
      <li>Review your training profile and security settings on your Dashboard.</li>
      <li>Choose an active membership plan (Monthly, Half-Yearly, or Yearly) to unlock facility access.</li>
      <li>Get ready to push past your mental and physical limits.</li>
    </ul>
    
    <p style="color: #A0A0A0; font-size: 14px; margin-bottom: 0;">See you on the mats.</p>
  `;

  const contentText = `
Welcome to the camp, ${displayName}.

Your official athlete profile has been registered under: ${email}.
You have taken the first step into world-class athletic conditioning, combat arts, and relentless training.

Next steps:
- Log in to your Athlete Dashboard: ${dashboardUrl}
- Select an active training plan: ${plansUrl}
- Gear up and prepare for high-intensity training.

See you on the mats.
  `.trim();

  return {
    subject,
    html: wrapHtml({
      title: 'WELCOME TO THE RANKS',
      preheader: 'Your Knockout Training athlete profile is ready.',
      contentHtml,
      actionUrl: dashboardUrl,
      actionText: 'ACCESS ATHLETE DASHBOARD',
    }),
    text: wrapText({
      title: 'WELCOME TO THE RANKS',
      contentText,
      actionUrl: dashboardUrl,
      actionText: 'Access Dashboard',
    }),
  };
};
