const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: "student_project",
    multipleStatements: true,
  });

  // Set default password for all students
  const studentHash = await bcrypt.hash(process.env.STUDENT_DEFAULT_PASSWORD || "Student@123", 10);
  await conn.query(
    "UPDATE students SET password_hash = ?, Email = LOWER(Email)",
    [studentHash]
  );
  console.log("✅ All students now have default passwords and normalized emails");

  // Set admin password
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@vcet.edu.in").toLowerCase();
  const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@123", 10);

  const [admins] = await conn.query("SELECT * FROM admins WHERE LOWER(email) = ?", [adminEmail]);
  if (admins.length === 0) {
    await conn.query("INSERT INTO admins (email, password_hash) VALUES (?, ?)", [adminEmail, adminPasswordHash]);
    console.log("✅ Admin inserted");
  } else {
    await conn.query("UPDATE admins SET password_hash = ? WHERE LOWER(email) = ?", [adminPasswordHash, adminEmail]);
    console.log("✅ Admin password updated");
  }

  await conn.end();
  console.log("🎉 Dev setup complete! You can now login with admin and students");
})();