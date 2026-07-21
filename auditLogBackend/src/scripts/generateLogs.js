import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const actors = [
  { email: 'priya.nair@company.com', role: 'admin' },
  { email: 'rahul.sharma@company.com', role: 'developer' },
  { email: 'alex.jones@company.com', role: 'analyst' },
  { email: 'sarah.connor@company.com', role: 'auditor' },
  { email: 'dev.ops@company.com', role: 'admin' },
  { email: 'john.doe@company.com', role: 'user' },
  { email: 'security.bot@company.com', role: 'system' },
  { email: 'guest.user@company.com', role: 'guest' }
];

const actions = [
  'DELETE_USER', 'CREATE_USER', 'UPDATE_ROLE', 'LOGIN_SUCCESS', 'LOGIN_FAILED',
  'ACCESS_DATABASE', 'EXPORT_DATA', 'UPDATE_SETTINGS', 'REVOKE_TOKEN', 'TRIGGER_BUILD'
];

const resourceTypes = ['USER', 'DATABASE', 'AUTH', 'SETTINGS', 'SYSTEM', 'REPORT'];

const regions = ['ap-south-1', 'us-east-1', 'eu-west-1', 'ap-southeast-1', 'us-west-2'];

const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const statuses = ['Resolved', 'Unresolved', 'Pending', 'Investigating'];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomIP() {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

function getRandomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
}

function generateLogs(count = 10000) {
  console.log(`Generating ${count} log records...`);
  const logs = [];
  const startDate = new Date('2025-01-01T00:00:00Z');
  const endDate = new Date('2025-06-30T23:59:59Z');

  for (let i = 1; i <= count; i++) {
    const actorObj = getRandomItem(actors);
    const resourceType = getRandomItem(resourceTypes);
    
    logs.push({
      actor: actorObj.email,
      role: actorObj.role,
      action: getRandomItem(actions),
      resource: `/api/${resourceType.toLowerCase()}s/${Math.floor(Math.random() * 1000) + 1}`,
      resourceType: resourceType,
      ipAddress: getRandomIP(),
      region: getRandomItem(regions),
      severity: getRandomItem(severities),
      status: getRandomItem(statuses),
      timestamp: getRandomDate(startDate, endDate)
    });
  }

  const outputPath = path.join(__dirname, '../../logs.json');
  fs.writeFileSync(outputPath, JSON.stringify(logs, null, 2));
  console.log(`Successfully generated ${count} records and saved to ${outputPath}`);
}

generateLogs(10000);
