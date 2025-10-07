import mysql from "mysql2/promise"

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "student_project",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
}

// Create connection pool for better performance
const pool = mysql.createPool(dbConfig)

// Test database connection
export async function testConnection() {
  try {
    const connection = await pool.getConnection()
    console.log("Database connected successfully")
    connection.release()
    return true
  } catch (error) {
    console.error("Database connection failed:", error)
    return false
  }
}

// Execute query with error handling
export async function executeQuery(query, params = []) {
  try {
    const [results] = await pool.execute(query, params)
    return results
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

// Get database connection from pool
export async function getConnection() {
  return await pool.getConnection()
}

// Seed sample data for testing
export async function seedSampleData() {
  try {
    // Create students table if it doesn't exist
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS students (
        student_ID INT PRIMARY KEY AUTO_INCREMENT,
        Student_Name VARCHAR(255) NOT NULL,
        Student_Department VARCHAR(255) NOT NULL,
        passing_year INT NOT NULL,
        Email VARCHAR(255) UNIQUE NOT NULL,
        Contact_Number VARCHAR(20),
        Placed_Company_Name VARCHAR(255) DEFAULT 'NA',
        Designation VARCHAR(255) DEFAULT 'NA',
        package DECIMAL(10,2) DEFAULT NULL,
        Offer_Letter_Link VARCHAR(500) DEFAULT 'NA',
        Higher_Studies_University_Name VARCHAR(255) DEFAULT 'NA',
        Higher_Studies_Country VARCHAR(255) DEFAULT 'NA',
        Higher_Studies_Course_Name VARCHAR(255) DEFAULT 'NA',
        Startup_Name VARCHAR(255) DEFAULT 'NA',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // Clear existing data
    await executeQuery("TRUNCATE TABLE students");
    
    // Insert sample data
    const sampleData = [
      // CSE Department
      { name: 'Prajwal Kanade', department: 'Computer Science', year: 2023, email: 'n@example.com', phone: '1234567890', placed: true, company: 'Google', package: 120000 },
      { name: 'Garv Khemka', department: 'Computer Science', year: 2023, email: 'e@example.com', phone: '2345678901', placed: true, company: 'Microsoft', package: 110000 },
      { name: 'Darshan Jha', department: 'Computer Science', year: 2022, email: 'b@example.com', phone: '3456789012', higher: true, university: 'Stanford', course: 'MS in AI' },
      { name: 'Ahmed Khan', department: 'Computer Science', year: 2022, email: 'e@example.com', phone: '4567890123', startup: true, startupName: 'TechInnovate' },
      
      
      { name: 'Sudeesh Koppikar', department: 'Computer Science', year: 2023, email: 'c@example.com', phone: '5678901234', placed: true, company: 'Intel', package: 95000 },
      { name: 'Priya Giakwad', department: 'Computer Science', year: 2023, email: 'a@example.com', phone: '6789012345', higher: true, university: 'MIT', course: 'MS in Robotics' },
      { name: 'Sayali Deshmukh', department: 'Computer Science', year: 2022, email: 'rd@example.com', phone: '7890123456', startup: true, startupName: 'CircuitLabs' },
      
      
      { name: 'Arjun Kadam', department: 'Computer Science', year: 2023, email: 'ank@example.com', phone: '8901234567', placed: true, company: 'Tesla', package: 105000 },
      { name: 'Aditya Kadam', department: 'Computer Science', year: 2022, email: 'ce@example.com', phone: '9012345678', higher: true, university: 'Caltech', course: 'MS in Robotics' },
      
     
      { name: 'Arati Sarvankar', department: 'Computer Science', year: 2023, email: 'y@example.com', phone: '0123456789', placed: true, company: 'BuildCorp', package: 85000 },
      { name: 'Tejas Mestry', department: 'Computer Science', year: 2022, email: 'ne@example.com', phone: '1234509876', higher: true, university: 'Berkeley', course: 'MS in Structural Engineering' }
    ]
    
    for (const student of sampleData) {
      await executeQuery(
        `INSERT INTO students (
          Student_Name, 
          Student_Department, 
          passing_year, 
          Email, 
          Contact_Number, 
          Placed_Company_Name, 
          package, 
          Higher_Studies_University_Name, 
          Higher_Studies_Course_Name, 
          Startup_Name
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          student.name,
          student.department,
          student.year,
          student.email,
          student.phone,
          student.placed ? student.company : 'NA',
          student.placed ? student.package : null,
          student.higher ? student.university : 'NA',
          student.higher ? student.course : 'NA',
          student.startup ? student.startupName : 'NA'
        ]
      )
    }
    
    console.log("Sample data seeded successfully")
    return true
  } catch (error) {
    console.error("Error seeding sample data:", error)
    return false
  }
}



export default pool
