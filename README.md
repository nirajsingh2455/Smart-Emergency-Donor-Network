# Blood Bank Management System — JavaScript Edition

This version replaces the PHP pages with a Node.js + Express backend and a JavaScript frontend. It reuses the existing MySQL `donors` table in database `nirajdb`.

## Requirements
- Node.js 18 or newer
- XAMPP MySQL (Apache is not required)
- VS Code

## Setup
1. Keep your old `NirajProject` folder and SQL export as backups.
2. Start **MySQL** in XAMPP. Apache is not needed for this application.
3. Open this folder in VS Code.
4. Copy `.env.example` to `.env`.
5. Check the database settings in `.env`. The defaults match the PHP `db.php` supplied with the project (`root`, blank password, database `nirajdb`).
6. Open the VS Code terminal in this folder and run:
   ```bash
   npm install
   ```
7. Set a new strong `ADMIN_PASSWORD` in `.env` before starting the application.
8. Run:
   ```bash
   npm start
   ```
9. Open `http://localhost:3000`.

The first run creates an `app_users` table and a hashed admin account if one does not already exist. The app does not change or delete donor records.

## Existing database
The supplied SQL export contains a `donors` table with 23 rows and an auto-increment counter at 32. It also contains unrelated WordPress tables. This application only reads/writes `donors` and creates its own `app_users` and `emergency_requests` tables.

If `nirajdb` is not present on your MySQL server, import your original SQL file into phpMyAdmin first:
- Create/select database `nirajdb`
- Import the `.sql` file

## Security notes
- Change the sample admin password and session secret.
- Do not commit `.env` or share it.
- Use only fictional/sample donor data in demonstrations. Donor phone numbers and health-related data are personal information.
- Eligibility is shown as a simple 90-day reminder based on the project's original rule; it is not a medical clearance. Actual donation eligibility must be confirmed by qualified blood-bank staff.

## Main routes
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/donors`
- `POST /api/donors`
- `GET /api/donors/:id`
- `PUT /api/donors/:id`
- `DELETE /api/donors/:id`
- `GET /api/dashboard`
- `POST /api/emergency/search`
- `POST /api/emergency`
- `GET /api/emergency`
