import fs from 'fs';

const records = JSON.parse(fs.readFileSync('all_89_notifications.json', 'utf8'));

console.log('Total records:', records.length);

const domainCounts = {};
records.forEach((r) => {
  const domain = r.recipient.split('@')[1] || 'unknown';
  domainCounts[domain] = (domainCounts[domain] || 0) + 1;
});
console.log('Domain breakdown:', domainCounts);

const statusCounts = {};
records.forEach((r) => {
  statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
});
console.log('Status breakdown:', statusCounts);

const typeCounts = {};
records.forEach((r) => {
  typeCounts[r.notificationType] = (typeCounts[r.notificationType] || 0) + 1;
});
console.log('Type breakdown:', typeCounts);

console.log('\n--- TARGET INVESTIGATIONS ---');
const targets = [
  'jyotishyt58@gmail.com',
  'lucky909792@gmail.com',
  'knockouttraining.notifications@gmail.com',
  'proxycheck_1795710685@test.com',
  'erjyotishverma@gmail.com',
  'admin@knockouttraining.com'
];

targets.forEach((tgt) => {
  const matches = records.filter((r) => r.recipient === tgt);
  console.log(`\nRecipient: ${tgt} (${matches.length} records):`);
  matches.forEach((m) => {
    console.log(`  ID: ${m._id} | Type: ${m.notificationType} | Status: ${m.status} | Key: ${m.eventKey} | Created: ${m.createdAt} | Sent: ${m.sentAt} | MsgId: ${m.resendEmailId}`);
  });
});
