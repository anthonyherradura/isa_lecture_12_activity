const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const PORT = Number(process.env.PORT) || 3000;
const INDEX_PATH = path.join(__dirname, 'index.html');
const MAX_NAME_LENGTH = 100; // matches name VARCHAR(100)

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'patients_db',
  // Return DATE columns as 'YYYY-MM-DD' strings. As JS Date objects they
  // can shift by a day depending on the server's time zone.
  dateStrings: true,
});

// Case-insensitive "contains" search, so "jack" finds "Jack Ma".
// The name is sent as a query parameter, never pasted into the SQL,
// so input like  ' OR 1=1 --  is searched for as plain text.
// LIKE wildcards (% and _) are escaped so they also match literally.
async function findPatientsByName(name) {
  const pattern = `%${name.replace(/[!%_]/g, '!$&')}%`;
  const [rows] = await pool.execute(
    "SELECT patientid, name, DoB FROM patients WHERE name LIKE ? ESCAPE '!' ORDER BY name",
    [pattern]
  );
  return rows;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function handlePatientSearch(url, res) {
  const name = (url.searchParams.get('name') || '').trim();

  if (!name) {
    return sendJson(res, 400, { error: 'Enter a patient name.' });
  }
  if (name.length > MAX_NAME_LENGTH) {
    return sendJson(res, 400, { error: `Names are at most ${MAX_NAME_LENGTH} characters.` });
  }

  try {
    const patients = await findPatientsByName(name);
    sendJson(res, 200, { patients });
  } catch (err) {
    // Connection failures can have an empty message, so log the code too.
    console.error('Database error:', err.code, err.message);
    sendJson(res, 500, { error: 'Could not search the database. Check the server log.' });
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    fs.readFile(INDEX_PATH, (err, html) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        return res.end('Could not load index.html');
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/patients') {
    handlePatientSearch(url, res);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
