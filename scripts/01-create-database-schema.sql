-- Use the existing student_project database
USE student_project;

-- 1. 'students' TABLE (No changes needed here)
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
    password_hash VARCHAR(255) DEFAULT NULL,
    career_details TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. CORRECTED 'curricular_activities' TABLE
CREATE TABLE IF NOT EXISTS curricular_activities (
    activity_id INT PRIMARY KEY AUTO_INCREMENT,
    student_ID INT NOT NULL, -- This is the only link you need to the students table
    -- The redundant 'Email' column has been removed.
    academic_year VARCHAR(10) NOT NULL,
    activity_type ENUM('Event', 'Publication') NOT NULL,
    activity_name VARCHAR(255) NOT NULL,
    award_won VARCHAR(255),
    event_level ENUM('State', 'National', 'International'),
    event_date DATE,
    publisher_name VARCHAR(255),
    publication_venue VARCHAR(255),
    volume_number INT,
    issue_number INT,
    publication_format ENUM('Hard Copy', 'Soft Copy', 'Online'),
    involvement_role VARCHAR(100),
    FOREIGN KEY (student_ID) REFERENCES students(student_ID) ON DELETE CASCADE
);

-- 3. CORRECTED 'extracurricular_activities' TABLE
CREATE TABLE IF NOT EXISTS extracurricular_activities (
    activity_id INT PRIMARY KEY AUTO_INCREMENT,
    student_ID INT NOT NULL, -- This is the only link you need to the students table
    -- The redundant 'Email' column has been removed.
    academic_year VARCHAR(10) NOT NULL,
    activity_type ENUM('Event', 'Publication') NOT NULL,
    activity_name VARCHAR(255) NOT NULL,
    award_won VARCHAR(255),
    organizing_body VARCHAR(255),
    event_level ENUM('State', 'National', 'International'),
    event_date DATE,
    publisher_name VARCHAR(255),
    publication_venue VARCHAR(255),
    volume_number INT,
    issue_number INT,
    publication_format ENUM('Hard Copy', 'Soft Copy', 'Online'),
    involvement_role VARCHAR(100),
    FOREIGN KEY (student_ID) REFERENCES students(student_ID) ON DELETE CASCADE
);

-- 4. 'admins' TABLE (No changes needed here)
CREATE TABLE IF NOT EXISTS admins (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);