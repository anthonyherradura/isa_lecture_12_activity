# Patient Lookup

Type a patient's name, press **Submit**, and the page shows that patient's ID and date of birth from a MySQL database.

- **Frontend:** `index.html` (a text box, a Submit button and a results table)
- **Backend:** `server.js` (a Node.js `http` server using `mysql2`)
- **Database:** `db.sql` (the `patients` table and sample data)

## Setup

1. Install Node.js 22.9 or later and have a MySQL server running.
2. Copy `.env.example` to `.env` and set your MySQL user and password.
3. Install dependencies, create the database and table, and start the server:
   ```
   npm install
   npm run db:setup
   npm start
   ```
   `npm run db:setup` runs `db.sql`. It's safe to run again: it never drops tables or adds duplicate rows.
4. Open http://localhost:3000.

## Deploy on Railway

1. Create a Railway project from this GitHub repo, then add a MySQL database with **+ New → Database → MySQL**.
2. In the app service's **Variables**, add:
   ```
   DB_HOST=${{MySQL.MYSQLHOST}}
   DB_PORT=${{MySQL.MYSQLPORT}}
   DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   DB_NAME=patients_db
   ```
3. In the app service's **Settings → Deploy → Pre-Deploy Command**, enter `npm run db:setup`.
4. In **Settings → Networking**, click **Generate Domain** to get the public URL.

## API

`GET /api/patients?name=<text>` returns every patient whose name contains the text (case-insensitive):

```json
{ "patients": [ { "patientid": 3, "name": "Jack Ma", "DoB": "1978-02-11" } ] }
```

**Warning: this version is intentionally vulnerable to SQL injection** for a lecture activity. The name is pasted directly into the SQL, so input like `' OR 1=1 -- ` (with a trailing space) returns every patient. Don't put real data in it, and restore the parameterized query in `server.js` afterwards.
