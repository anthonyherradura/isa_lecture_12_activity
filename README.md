# Patient Lookup

Type a patient's name, press **Submit**, and the page shows that patient's ID and date of birth from a MySQL database.

- **Frontend:** `index.html` (a text box, a Submit button and a results table)
- **Backend:** `server.js` (a Node.js `http` server using `mysql2`)
- **Database:** `db.sql` (the `patients` table and sample data)

## Setup

1. Install Node.js 22.9 or later and have a MySQL server running.
2. Create the database and table:
   ```
   mysql -u root -p < db.sql
   ```
   Or paste `db.sql` into phpMyAdmin or MySQL Workbench and run it.
3. Copy `.env.example` to `.env` and set your MySQL user and password.
4. Install dependencies and start the server:
   ```
   npm install
   npm start
   ```
5. Open http://localhost:3000.

## API

`GET /api/patients?name=<text>` returns every patient whose name contains the text (case-insensitive):

```json
{ "patients": [ { "patientid": 3, "name": "Jack Ma", "DoB": "1978-02-11" } ] }
```

The name is passed to MySQL as a query parameter, so it can't be used for SQL injection.
