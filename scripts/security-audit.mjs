import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src', 'public', 'dist'];

// Patterns that must NEVER appear in public source or build artifacts
const FORBIDDEN_PATTERNS = [
  { name: 'Groq / OpenAI key prefix', regex: /\bgsk_[A-Za-z0-9]{16,}|\bsk-[A-Za-z0-9]{20,}/g },
  { name: 'GitHub token prefix', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}/g },
  { name: 'PostgreSQL / Mongo connection string', regex: /\b(postgres|postgresql|mongodb\+srv):\/\/[^\s"']+/gi },
  { name: 'Private MQTT broker URI', regex: /\bmqtts?:\/\/[^\s"']+/gi },
  { name: 'Private LAN IP address', regex: /(?<![.\da-fA-F])(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?![.\da-fA-F])/g },
  { name: 'Phone numbers from private posters/company pages', regex: /\b(98411\s?47135|73974\s?85558|86374\s?57886|7338891716|07305311949|96005\s?95175)\b/g },
  { name: 'Unrelated person PII', regex: /\bkamaleesuresh@gmail\.com\b/gi },
  { name: 'Excluded NanoCore reference in public portfolio output', regex: /\bnanocore\b/gi },
  { name: 'Private repository URL exposure', regex: /github\.com\/harishsuresh9551-stack\/(min-shakthi|minsakthi-energy-dashboard|minsakthi-vercel-to-cloudflare|HARIFY|caught-on-wifi)(?!-site)\b/gi },
];

async function collectFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      files.push(...(await collectFiles(full)));
    } else if (/\.(ts|tsx|js|jsx|css|html|json|txt|xml|md)$/i.test(e.name)) {
      files.push(full);
    }
  }
  return files;
}

async function runAudit() {
  const violations = [];
  let scannedCount = 0;

  for (const relDir of SCAN_DIRS) {
    const absDir = path.join(ROOT, relDir);
    const files = await collectFiles(absDir);
    for (const file of files) {
      scannedCount++;
      const text = await fs.readFile(file, 'utf8');
      for (const rule of FORBIDDEN_PATTERNS) {
        const match = text.match(rule.regex);
        if (match) {
          violations.push({
            file: path.relative(ROOT, file),
            rule: rule.name,
            sample: match[0],
          });
        }
      }
    }
  }

  // Verify no .env file exists at root
  const rootEntries = await fs.readdir(ROOT);
  const envFiles = rootEntries.filter((f) => f === '.env' || (f.startsWith('.env.') && f !== '.env.example'));
  for (const ef of envFiles) {
    violations.push({ file: ef, rule: 'Forbidden committed .env file', sample: ef });
  }

  if (violations.length > 0) {
    console.error('SECURITY AUDIT FAILED:', violations);
    process.exit(1);
  }

  console.log(`Security audit passed across ${scannedCount} files (src/, public/, dist/). Zero secrets or private exposures found.`);
}

runAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
