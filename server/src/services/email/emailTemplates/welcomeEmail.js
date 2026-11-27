import { wrapHtml, wrapText } from './baseTemplate.js';

export const generateWelcomeEmail = ({ name, email, appBaseUrl = 'http://localhost:5173' }) => {
  const displayName = name || 'Fighter';
  const dashboardUrl = `${appBaseUrl}/dashboard`;
  const plansUrl = `${appBaseUrl}/membership`;

  const subject = `Welcome to Knockout Training, ${displayName}! 🥊`;

  const contentHtml = `
    <p style="margin-top: 0;">Welcome to the camp, <strong>${displayName}</strong>.</p>
    <p>Your official athlete profile is now active. You have taken the first step into world-class athletic conditioning, combat arts, and relentless physical conditioning.</p>

    <p>What to do next:</p>
    <ul style="padding-left: 20px; margin-bottom: 20px; line-height: 24px;">
      <li>Access your Athlete Dashboard to complete your profile.</li>
      <li>Explore our training tiers (Monthly, Half-Yearly, or Yearly) to unlock sparring and gym floor privileges.</li>
      <li>Get ready to push past your mental and physical limits.</li>
    </ul>

    <p style="color: #A0A0A0; font-size: 14px; margin-bottom: 0;">See you on the mats.</p>
  `;

  const contentText = `
Welcome to the camp, ${displayName}.

Your official athlete profile is now active.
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
