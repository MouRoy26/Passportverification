// =====================================================================
// Run once after `npm install` and after the schema.sql has been
// imported, to create the default admin login:
//   email:    admin@passport.gov
//   password: Admin@123
//
// Usage:  npm run seed:admin
// =====================================================================
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

(async () => {
  try {
    const email = 'admin@passport.gov';
    const plainPassword = 'Admin@123';
    const password_hash = await bcrypt.hash(plainPassword, 10);

    const [existing] = await pool.query('SELECT admin_id FROM admins WHERE email = ?', [email]);
    if (existing.length > 0) {
      await pool.query('UPDATE admins SET password_hash = ? WHERE email = ?', [password_hash, email]);
      console.log('Existing admin account updated with fresh password hash.');
    } else {
      await pool.query(
        `INSERT INTO admins (full_name, email, password_hash, role)
         VALUES (?, ?, ?, 'super_admin')`,
        ['System Administrator', email, password_hash]
      );
      console.log('Default admin account created.');
    }

    console.log('Login with -> email: admin@passport.gov | password: Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin account:', err.message);
    process.exit(1);
  }
})();
