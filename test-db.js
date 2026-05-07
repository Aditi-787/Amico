const { neon } = require('@neondatabase/serverless');
const fs = require('fs');

// Load .env.local manually
const envFile = fs.readFileSync('.env.local', 'utf8');
envFile.split('\n').forEach(line => {
  const idx = line.indexOf('=');
  if (idx > 0) {
    const key = line.substring(0, idx).trim();
    const val = line.substring(idx + 1).trim();
    process.env[key] = val;
  }
});

const url = process.env.DATABASE_URL;
console.log('DATABASE_URL found:', url ? 'YES -> ' + url.substring(0, 40) + '...' : 'NO - NOT SET!');

if (!url) {
  console.log('ERROR: DATABASE_URL is missing from .env.local');
  process.exit(1);
}

const sql = neon(url);
sql('SELECT table_name FROM information_schema.tables WHERE table_schema = \'public\'')
  .then(rows => {
    console.log('✅ DB Connected! Tables:', rows.map(r => r.table_name).join(', ') || 'NO TABLES FOUND - run schema.sql!');
  })
  .catch(err => {
    console.log('❌ DB Connection FAILED:', err.message);
  });
