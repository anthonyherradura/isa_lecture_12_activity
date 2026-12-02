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

// !!! INTENTIONALLY VULNERABLE TO SQL INJECTION, for a lecture activity !!!
// The typed name is pasted straight into the SQL text, so input like
//   ' OR 1=1 --
// becomes part of the query instead of being searched for.
// To make it safe again, send the name as a parameter instead:
//   pool.execute("... WHERE name LIKE ? ESCAPE '!' ...", [pattern])
// with % and _ in the name escaped as !% and !_.
async function findPatientsByName(name) {
  const sql = `SELECT patientid, name, DoB FROM patients WHERE name LIKE '%${name}%' ORDER BY name`;
  console.log('Running SQL:', sql); // shows the injected query in the server log
  const [rows] = await pool.query(sql);
  return rows;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function handlePatientSearch(url, res) {
  // Not trimmed, so a payload ending in "-- " keeps the space MySQL
  // needs after -- for it to count as a comment.
  const name = url.searchParams.get('name') || '';

  if (!name.trim()) {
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
