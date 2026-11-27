import fs from 'fs';

const records = JSON.parse(fs.readFileSync('all_89_notifications.json', 'utf8'));

// Check domains
const domainMap = {};
records.forEach(r => {
  const domain = r.recipient.split('@')[1];
  domainMap[domain] = (domainMap[domain] || 0) + 1;
});
console.log('Domains:', domainMap);

// Let's identify the categories:
// 1. Real User Notifications (sent to actual gym users)
// 2. Real Admin Notifications (sent to admin alerting on real gym users)
// 3. Automated Test Notifications (sent to test domains: testknockout.com, knockout.com, example.com)
// 4. Test Admin Notifications (sent to admin alerting on test athletes)
// 5. Ambiguous / Unknown

const realUserEmails = ['lucky909792@gmail.com', 'erjyotishverma@gmail.com', 'jyotishyt58@gmail.com'];
const adminEmails = ['knockouttraining.notifications@gmail.com', 'admin@knockouttraining.com'];

const classified = {
  realUser: [],
  realAdmin: [],
  testAthlete: [],
  testAdmin: [],
  unknown: []
};

records.forEach(r => {
  const recipient = r.recipient.toLowerCase();
  
  if (realUserEmails.includes(recipient)) {
    classified.realUser.push(r);
  } else if (recipient === 'testknockout.com' || recipient.endsWith('@testknockout.com') ||
             recipient === 'knockout.com' || recipient.endsWith('@knockout.com') ||
             recipient === 'example.com' || recipient.endsWith('@example.com')) {
    classified.testAthlete.push(r);
  } else if (adminEmails.includes(recipient)) {
    // Check if this admin notification is for a real user or a test user
    // Look at subject or eventKey or payload
    const subject = r.subject || '';
    const isRealUserSubject = subject.includes('Lucky Raj') ||
                              subject.includes('lucky909792@gmail.com') ||
                              subject.includes('erjyotishverma@gmail.com') ||
                              subject.includes('jyotish Yt') ||
                              subject.includes('jyotishyt58@gmail.com') ||
                              r.eventKey.includes('6b09d62ad2d75fffab3684f5') || // Lucky Raj user
                              r.eventKey.includes('6b09d69cd2d75fffab36852c') || // Lucky Raj order
                              r.eventKey.includes('6b09df93d2d75fffab36879f') || // erjyotishverma user
                              r.eventKey.includes('6b09dfb0d2d75fffab3687e3') || // erjyotishverma order
                              r.eventKey.includes('6b09cac68524f5a56263b7a6');   // jyotishyt user

    if (isRealUserSubject) {
      classified.realAdmin.push(r);
    } else {
      classified.testAdmin.push(r);
    }
  } else {
    classified.unknown.push(r);
  }
});

console.log('\n--- CLASSIFICATION COUNTS ---');
console.log('Real User Notifications:', classified.realUser.length);
console.log('Real Admin Notifications:', classified.realAdmin.length);
console.log('Automated Test Athlete Notifications:', classified.testAthlete.length);
console.log('Automated Test Admin Notifications:', classified.testAdmin.length);
console.log('Unknown / Ambiguous:', classified.unknown.length);
console.log('Total:', classified.realUser.length + classified.realAdmin.length + classified.testAthlete.length + classified.testAdmin.length + classified.unknown.length);

console.log('\n--- REAL USER NOTIFICATIONS ---');
classified.realUser.forEach(r => {
  console.log(`[${r._id}] ${r.recipient} | ${r.notificationType} | status: ${r.status} | subject: ${r.subject} | key: ${r.eventKey}`);
});

console.log('\n--- REAL ADMIN NOTIFICATIONS ---');
classified.realAdmin.forEach(r => {
  console.log(`[${r._id}] ${r.recipient} | ${r.notificationType} | status: ${r.status} | subject: ${r.subject} | key: ${r.eventKey}`);
});

console.log('\n--- TEST ATHLETE NOTIFICATIONS (Sample) ---');
console.log(`Count: ${classified.testAthlete.length}`);

console.log('\n--- TEST ADMIN NOTIFICATIONS (Sample) ---');
console.log(`Count: ${classified.testAdmin.length}`);

fs.writeFileSync('classified_notifications.json', JSON.stringify(classified, null, 2));
