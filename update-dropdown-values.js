require('dotenv').config();
const mysql = require('mysql2/promise');

async function updateDropdownValues() {
  // Create database connection
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('Connected to database successfully');

    // Update existing students with new department values
    await connection.execute(`
      UPDATE students 
      SET Student_Department = 'Computer Science and Engineering(Data Science)' 
      WHERE Student_Department = 'CSE(DS)'
    `);

    // Add students with new department values if they don't exist
    const departments = [
      'Computer Science and Engineering(Data Science)',
      'Computer Engineering',
      'Information Technology'
    ];

    for (const dept of departments) {
      // Check if we already have students with this department
      const [rows] = await connection.execute('SELECT COUNT(*) as count FROM students WHERE Student_Department = ?', [dept]);
      
      if (rows[0].count === 0) {
        // Add a sample student with this department
        await connection.execute(`
          INSERT INTO students (Student_Name, Student_Department, passing_year) 
          VALUES (?, ?, ?)
        `, [`Sample Student - ${dept}`, dept, '2024']);
        
        console.log(`Added sample student for department: ${dept}`);
      } else {
        console.log(`Department ${dept} already has students`);
      }
    }

    // Add students with new passing years if they don't exist
    const passingYears = ['2023', '2024', '2025'];
    
    for (const year of passingYears) {
      // Check if we already have students with this passing year
      const [rows] = await connection.execute('SELECT COUNT(*) as count FROM students WHERE passing_year = ?', [year]);
      
      if (rows[0].count === 0) {
        // Add a sample student with this passing year
        await connection.execute(`
          INSERT INTO students (Student_Name, Student_Department, passing_year) 
          VALUES (?, ?, ?)
        `, [`Sample Student - ${year}`, 'Computer Science and Engineering(Data Science)', year]);
        
        console.log(`Added sample student for passing year: ${year}`);
      } else {
        console.log(`Passing year ${year} already has students`);
      }
    }

    console.log('Database updated successfully');
  } catch (error) {
    console.error('Error updating database:', error);
  } finally {
    await connection.end();
    console.log('Database connection closed');
  }
}

updateDropdownValues();