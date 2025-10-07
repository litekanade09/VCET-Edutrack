// Database setup script
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupDatabase() {
  // Database connection configuration
  const dbConfig = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    multipleStatements: true // Allow multiple SQL statements
  };

  try {
    // Create connection
    const connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL server');

    // Read SQL files
    const schemaSQL = fs.readFileSync(path.join(__dirname, 'scripts', '01-create-database-schema.sql'), 'utf8');
    const seedSQL = fs.readFileSync(path.join(__dirname, 'scripts', '02-seed-sample-data.sql'), 'utf8');

    // Execute schema creation statement-by-statement to tolerate old MySQL syntax
    console.log('Creating database schema...');
    const statements = schemaSQL
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      // Skip DROP INDEX statements entirely for compatibility
      if (/^DROP\s+INDEX/i.test(stmt) || /^ALTER\s+TABLE\s+.*\s+DROP\s+INDEX/i.test(stmt)) {
        console.warn('Skipping DROP INDEX for compatibility:', stmt);
        continue;
      }
      try {
        await connection.query(stmt);
      } catch (err) {
        // Ignore errors when creating an index that already exists
        if (/^CREATE\s+INDEX/i.test(stmt)) {
          console.warn('Index create issue (likely exists), continuing:', err.code || err.message);
          continue;
        }
        throw err;
      }
    }
    console.log('Database schema created successfully');

    // Ensure new auth/profile columns exist on students table (idempotent)
    console.log('Ensuring auth/profile columns exist...');
    const safeAlter = async (sql) => {
      try { await connection.query(sql); } catch (e) {
        if (e && (e.code === 'ER_DUP_FIELDNAME' || /Duplicate column/i.test(e.sqlMessage))) {
          console.warn('Column already exists, continuing');
        } else {
          throw e;
        }
      }
    };
    await safeAlter("ALTER TABLE students ADD COLUMN password_hash VARCHAR(255) NULL");
    await safeAlter("ALTER TABLE students ADD COLUMN extracurricular TEXT NULL");
    await safeAlter("ALTER TABLE students ADD COLUMN co_curricular TEXT NULL");
    await safeAlter("ALTER TABLE students ADD COLUMN career_details TEXT NULL");
    // Ensure admins table exists (in case schema script was older)
    await connection.query(
      "CREATE TABLE IF NOT EXISTS admins (admin_id INT PRIMARY KEY AUTO_INCREMENT, email VARCHAR(255) UNIQUE NOT NULL, password_hash VARCHAR(255) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)"
    );

    // Execute data seeding
    console.log('Seeding sample data...');
    await connection.query(seedSQL);
    console.log('Sample data seeded successfully');

    // Seed default admin user with hashed password
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@vcet.edu.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
    const adminHash = await bcrypt.hash(adminPassword, 10);
    await connection.query(
      'INSERT INTO admins (email, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      [adminEmail, adminHash]
    );
    console.log('Admin user seeded:', adminEmail);

    // Optionally seed passwords for a few sample students if emails exist
    const studentPassword = process.env.STUDENT_DEFAULT_PASSWORD || 'Student@123';
    const studentHash = await bcrypt.hash(studentPassword, 10);
    await connection.query(
      "UPDATE students SET password_hash = ? WHERE Email LIKE '%.edu%' OR Email LIKE '%@email.com'",
      [studentHash]
    );
    console.log('Sample student passwords set (default).');

    // Close connection
    await connection.end();
    console.log('Database setup completed successfully');
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  }
}

setupDatabase();