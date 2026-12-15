// Fetches the birthdays from the private Apps Script and saves them ENCRYPTED as birthdays.json
// next to the site, so the TV can show them at once instead of waiting for Google on every load.
// Only someone with the secret key (the one in the PiSignage address) can read the file.
// Runs in GitHub Actions (.github/workflows/birthdays.yml); the key comes from the repository secret BIRTHDAY_KEY.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHmac, randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';

const KEY = process.env.BIRTHDAY_KEY;
const SOURCE = process.env.BIRTHDAY_SOURCE;
const FILE = 'birthdays.json';
const ITERATIONS = 10000;   // the key itself is long and random, so this can stay low (faster on the TV)

if (!KEY || !SOURCE) { console.error('BIRTHDAY_KEY or BIRTHDAY_SOURCE is missing'); process.exit(1); }

const res = await fetch(SOURCE + (SOURCE.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(KEY), { redirect: 'follow' });
if (!res.ok) { console.error('Apps Script answered ' + res.status); process.exit(1); }
const data = await res.json();
if (data.error || !Array.isArray(data.birthdays)) { console.error('Apps Script refused: ' + (data.error || 'no list')); process.exit(1); }

const list = data.birthdays.map(b => ({ name: String(b.name), day: +b.day, month: +b.month }))
  .sort((a, b) => a.month - b.month || a.day - b.day || a.name.localeCompare(b.name));
const plain = JSON.stringify(list);
const check = createHmac('sha256', KEY).update(plain).digest('hex');   // tells if the list changed, without revealing it
const today = new Date().toISOString().slice(0, 10);

if (existsSync(FILE)) {
  try {
    const old = JSON.parse(readFileSync(FILE, 'utf8'));
    if (old.check === check && String(old.updated).slice(0, 10) === today) { console.log('No change'); process.exit(0); }
  } catch {}
}

const salt = randomBytes(16), iv = randomBytes(12);
const key = pbkdf2Sync(KEY, salt, ITERATIONS, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final(), cipher.getAuthTag()]);

writeFileSync(FILE, JSON.stringify({
  v: 1, updated: new Date().toISOString(), check, iterations: ITERATIONS,
  salt: salt.toString('base64'), iv: iv.toString('base64'), data: enc.toString('base64')
}) + '\n');
console.log('Updated ' + FILE + ' (' + list.length + ' birthdays)');
