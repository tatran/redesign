/**
 * Neon DB Access Logger for SEDIR, s. r. o. Redesign
 *
 * Direct HTTP SQL Execution with Neon Serverless API (Zero npm dependencies)
 * Auto-initializes `page_access_logs` table with proper indexes.
 */

const fs = require('fs');
const path = require('path');

let DATABASE_URL = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '';

if (process.argv[2] && process.argv[2].startsWith('postgres')) {
  DATABASE_URL = process.argv[2];
}

if (!DATABASE_URL) {
  try {
    const configPath = path.join(__dirname, 'neon-config.js');
    if (fs.existsSync(configPath)) {
      const configContent = fs.readFileSync(configPath, 'utf8');
      const match = configContent.match(/DATABASE_URL:\s*["'](postgres[^"']+)["']/);
      if (match && match[1]) {
        DATABASE_URL = match[1];
      }
    }
  } catch (e) {}
}

function parseNeonUrl(url) {
  if (!url || !url.startsWith('postgres')) return null;
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      user: parsed.username,
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ''),
      endpointId: parsed.hostname.split('.')[0]
    };
  } catch (err) {
    console.error('Failed to parse DATABASE_URL:', err.message);
    return null;
  }
}

async function executeNeonSql(sql, params = []) {
  if (!DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured in environment variables.');
  }

  const dbConfig = parseNeonUrl(DATABASE_URL);
  if (!dbConfig) {
    throw new Error('Invalid PostgreSQL / Neon connection string.');
  }

  let query = sql;
  params.forEach((val, idx) => {
    const placeholder = `$${idx + 1}`;
    let formattedVal;
    if (val === null || val === undefined) {
      formattedVal = 'NULL';
    } else if (typeof val === 'number') {
      formattedVal = val;
    } else {
      formattedVal = `'${String(val).replace(/'/g, "''")}'`;
    }
    query = query.replace(placeholder, formattedVal);
  });

  const endpointUrl = `https://${dbConfig.host}/sql`;

  const response = await fetch(endpointUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': DATABASE_URL
    },
    body: JSON.stringify({ query })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Neon SQL API HTTP ${response.status}: ${errorText}`);
  }

  return await response.json();
}

async function initNeonTable() {
  const ddl = `
    CREATE TABLE IF NOT EXISTS page_access_logs (
      id BIGSERIAL PRIMARY KEY,
      access_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ip_address VARCHAR(45) NOT NULL,
      domain_url TEXT NOT NULL,
      user_agent TEXT,
      referrer TEXT,
      language VARCHAR(10) DEFAULT 'sk-SK',
      theme VARCHAR(10) DEFAULT 'dark',
      screen_resolution VARCHAR(30),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_page_access_logs_time ON page_access_logs (access_time DESC);
    CREATE INDEX IF NOT EXISTS idx_page_access_logs_domain ON page_access_logs (domain_url);
  `;

  if (DATABASE_URL) {
    await executeNeonSql(ddl);
    console.log('Neon DB table `page_access_logs` verified / created.');
  }
}

async function logAccess(data) {
  const accessTime = data.timestamp || new Date().toISOString();
  const ipAddress = data.ip_address || '127.0.0.1';
  const domainUrl = data.domain_url || 'https://sedir.sk/';
  const userAgent = data.user_agent || 'Unknown Client';
  const referrer = data.referrer || '';
  const language = data.language || 'sk-SK';
  const theme = data.theme || 'dark';
  const screenResolution = data.screen_resolution || '';

  if (DATABASE_URL) {
    try {
      const sql = `
        INSERT INTO page_access_logs (access_time, ip_address, domain_url, user_agent, referrer, language, theme, screen_resolution)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, access_time, ip_address, domain_url;
      `;
      const result = await executeNeonSql(sql, [
        accessTime,
        ipAddress,
        domainUrl,
        userAgent,
        referrer,
        language,
        theme,
        screenResolution
      ]);
      return { success: true, mode: 'neon_db', result };
    } catch (err) {
      console.error('Neon DB insertion error:', err.message);
      return fallbackLocalLog(data, err.message);
    }
  } else {
    return fallbackLocalLog(data, 'DATABASE_URL environment variable is not set.');
  }
}

function fallbackLocalLog(data, reason) {
  const logFile = path.join(__dirname, '.access_logs.json');
  let logs = [];
  try {
    if (fs.existsSync(logFile)) {
      logs = JSON.parse(fs.readFileSync(logFile, 'utf8'));
    }
  } catch (e) {
    logs = [];
  }

  const record = {
    ...data,
    logged_at_local: new Date().toISOString(),
    neon_status: 'pending_db_url',
    note: reason
  };

  logs.unshift(record);
  if (logs.length > 100) logs.pop();

  try {
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2), 'utf8');
  } catch (err) {}

  return { success: true, mode: 'local_fallback', record, reason };
}

if (require.main === module) {
  (async () => {
    console.log('--- Testing Neon DB Access Logger (SEDIR, s. r. o.) ---');
    console.log('DATABASE_URL present:', Boolean(DATABASE_URL));

    const sample = {
      timestamp: new Date().toISOString(),
      ip_address: '195.168.42.18',
      domain_url: 'https://livingpixelstudios.com/redesign/sedir-redesign/',
      language: 'sk-SK',
      theme: 'dark',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0',
      screen_resolution: '1920x1080'
    };

    const res = await logAccess(sample);
    console.log('Log result:', JSON.stringify(res, null, 2));
  })();
}

module.exports = {
  logAccess,
  initNeonTable,
  executeNeonSql,
  parseNeonUrl
};
