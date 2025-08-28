E-MENU PRO — Setup (Login + Dashboard + MySQL + QR)
=================================================

1) Install XAMPP (Apache + MySQL).
   Start both services.

2) Copy project to web root:
   - macOS:   /Applications/XAMPP/htdocs/e-menu-pro
   - Windows: C:\xampp\htdocs\e-menu-pro
   - Linux:   /opt/lampp/htdocs/e-menu-pro

3) Create DB:
   - Go to http://localhost/phpmyadmin
   - Import sql/create_schema.sql (creates DB 'emenu' + tables).

4) Seed default users:
   - Visit http://localhost/e-menu-pro/api/seed_admin.php in your browser once.
   - Admin: admin / admin123
   - Attendant: attendant1 / attendant123

5) Adjust DB credentials if needed:
   - Edit api/config.php (DB_USER / DB_PASS / DB_HOST).

6) Open app:
   - Login page:  http://localhost/e-menu-pro/login.html
   - Menu page:   http://localhost/e-menu-pro/index.html (requires login)
   - Dashboard:   http://localhost/e-menu-pro/dashboard.html (requires login)

7) QR Code (local file):
   - Download qrcode.min.js (MIT) from https://github.com/davidshimjs/qrcodejs
   - Put it into assets/qrcode.min.js (replace the placeholder file).
   - In the app top bar, click "QR Code", set URL (e.g., http://localhost/e-menu-pro/index.html), then Generate.

8) Orders:
   - Choose Table, enter attendant/customer details.
   - Add items, adjust quantities, Confirm The Order.
   - Data saved to MySQL (customers, orders, items).

9) Dashboard:
   - Filter by date and attendant (admins see all; attendants see only their orders).
   - Export CSV.

10) Common issues:
   - If API calls fail, ensure you’re using http://localhost (not file://).
   - Check php_error_log if needed (XAMPP logs).

Enjoy!
