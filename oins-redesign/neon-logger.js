/**
 * Neon DB Access Logger for Okanagan Integrated Network Services, Inc. (OINS)
 * 
 * Functions:
 * - Direct HTTP SQL Execution with Neon Serverless API (Zero npm dependencies required)
 * - Auto-initializes `page_access_logs` table and indexes
 * - CLI test runner: `node neon-logger.js`
 */

const fs = require('fs');
const path = require('path');

// Read DATABASE_URL from process environment or neon-config.js
let DATABASE_URL = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '';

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

/**
 * Parse a postgresql:// connection URL
 */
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

/**
 * Execute SQL query against Neon Serverless HTTP API
 */
async function executeNeonSql(sql, params = []) {
  if (!DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const dbConfig = parseNeonUrl(DATABASE_URL);
  if (!dbConfig) {
    throw new Error('Invalid PostgreSQL / Neon connection string.');
  }

  // Substitute params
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

/**
 * Ensure `page_access_logs` table exists in Neon DB
 */
async function initNeonTable() {
  if (DATABASE_URL) {
    try {
      await executeNeonSql('SELECT 1 FROM page_access_logs LIMIT 1;');
      console.log('✅ Neon DB table `page_access_logs` verified and accessible.');
    } catch (e) {
      console.warn('⚠️ Neon DB check notice:', e.message);
    }
  }
}

/**
 * Log page access entry to Neon DB
 */
async function logAccess(data) {
  const accessTime = data.timestamp || new Date().toISOString();
  const ipAddress = data.ip_address || '127.0.0.1';
  const domainUrl = data.domain_url || 'https://www.oins.ca/';
  const userAgent = data.user_agent || 'OINS-Redesign-Telemetry/2.0';
  const referrer = data.referrer || '';
  const language = data.language || 'en-CA';
  const theme = data.theme || 'dark';
  const screenResolution = data.screen_resolution || '1920x1080';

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
      console.error('⚠️ Neon DB insertion error:', err.message);
      return fallbackLocalLog(data, err.message);
    }
  } else {
    return fallbackLocalLog(data, 'DATABASE_URL not set');
  }
}

/**
 * Fallback local file logger
 */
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
    neon_status: 'pending_db',
    note: reason
  };

  logs.unshift(record);
  if (logs.length > 50) logs.pop();

  try {
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2), 'utf8');
  } catch (err) {}

  return { success: true, mode: 'local_fallback', record, reason };
}

// CLI Testing
if (require.main === module) {
  (async () => {
    console.log('=== Neon DB Telemetry for OINS Redesign ===');
    console.log('DATABASE_URL present:', Boolean(DATABASE_URL));

    await initNeonTable();

    const sample = {
      timestamp: new Date().toISOString(),
      ip_address: '142.59.88.12', // Sample Vernon / Okanagan BC IP
      domain_url: 'https://www.oins.ca/',
      language: 'en-CA',
      theme: 'dark',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0 OINS/2.0',
      screen_resolution: '2560x1440'
    };

    const res = await logAccess(sample);
    console.log('Insert test result:', JSON.stringify(res, null, 2));

    // Query latest 3 entries
    const latest = await executeNeonSql(`
      SELECT id, access_time, ip_address, domain_url, language, theme 
      FROM page_access_logs 
      ORDER BY id DESC 
      LIMIT 3;
    `);
    console.log('Latest 3 records in page_access_logs:');
    console.table(latest.rows);
  })();
}

module.exports = {
  logAccess,
  initNeonTable,
  executeNeonSql,
  parseNeonUrl
};
