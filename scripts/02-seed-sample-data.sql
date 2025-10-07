-- Clear existing data by temporarily disabling foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE students;
TRUNCATE TABLE curricular_activities;
TRUNCATE TABLE extracurricular_activities;
TRUNCATE TABLE admins;

SET FOREIGN_KEY_CHECKS = 1;

-- Insert 25 sample students
INSERT INTO students (
    Student_Name, Student_Department, passing_year, Email, Contact_Number,
    Placed_Company_Name, Designation, package, Offer_Letter_Link,
    Higher_Studies_University_Name, Higher_Studies_Country, Higher_Studies_Course_Name,
    Startup_Name
) VALUES
('John Smith', 'Computer Science and Engineering (Data Science)', 2024, 'john.smith@vcet.edu.in', '+1234567890', 'Google', 'Software Engineer', 120000.00, 'https://example.com/offer1.pdf', 'NA', 'NA', 'NA', 'NA'),
('Sarah Johnson', 'Computer Engineering', 2024, 'sarah.j@vcet.edu.in', '+1234567891', 'Microsoft', 'Data Scientist', 115000.00, 'https://example.com/offer2.pdf', 'NA', 'NA', 'NA', 'NA'),
('Mike Chen', 'Information Technology', 2023, 'mike.chen@vcet.edu.in', '+1234567892', 'Amazon', 'Cloud Engineer', 110000.00, 'https://example.com/offer3.pdf', 'NA', 'NA', 'NA', 'NA'),
('Emily Davis', 'Computer Science and Engineering (Data Science)', 2024, 'emily.d@vcet.edu.in', '+1234567893', 'Meta', 'Frontend Developer', 125000.00, 'https://example.com/offer4.pdf', 'NA', 'NA', 'NA', 'NA'),
('Alex Rodriguez', 'Computer Engineering', 2023, 'alex.r@vcet.edu.in', '+1234567894', 'Apple', 'iOS Developer', 130000.00, 'https://example.com/offer5.pdf', 'NA', 'NA', 'NA', 'NA'),
('Lisa Wang', 'Computer Science and Engineering (Data Science)', 2024, 'lisa.w@vcet.edu.in', '+1234567895', 'NA', 'NA', NULL, 'NA', 'Stanford University', 'USA', 'MS Computer Science', 'NA'),
('David Brown', 'Information Technology', 2023, 'david.b@vcet.edu.in', '+1234567896', 'NA', 'NA', NULL, 'NA', 'MIT', 'USA', 'MS Data Science', 'NA'),
('Anna Taylor', 'Computer Engineering', 2024, 'anna.t@vcet.edu.in', '+1234567897', 'NA', 'NA', NULL, 'NA', 'University of Toronto', 'Canada', 'MS Software Engineering', 'NA'),
('James Wilson', 'Computer Science and Engineering (Data Science)', 2023, 'james.w@vcet.edu.in', '+1234567898', 'NA', 'NA', NULL, 'NA', 'Oxford University', 'UK', 'MS Artificial Intelligence', 'NA'),
('Maria Garcia', 'Computer Engineering', 2024, 'maria.g@vcet.edu.in', '+1234567899', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'TechStart Solutions'),
('Robert Lee', 'Information Technology', 2023, 'robert.l@vcet.edu.in', '+1234567800', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'InnovateLab'),
('Jennifer Kim', 'Computer Science and Engineering (Data Science)', 2024, 'jennifer.k@vcet.edu.in', '+1234567801', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'DataFlow Startup'),
('Tom Anderson', 'Computer Engineering', 2025, 'tom.a@vcet.edu.in', '+1234567802', 'Tesla', 'Software Engineer', 135000.00, 'https://example.com/offer6.pdf', 'NA', 'NA', 'NA', 'NA'),
('Sophie Miller', 'Information Technology', 2025, 'sophie.m@vcet.edu.in', '+1234567803', 'NA', 'NA', NULL, 'NA', 'Harvard University', 'USA', 'MS Computer Science', 'NA'),
('Chris Thompson', 'Computer Science and Engineering (Data Science)', 2025, 'chris.t@vcet.edu.in', '+1234567804', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'AI Ventures'),
('Natalie Scott', 'Computer Engineering', 2024, 'natalie.s@vcet.edu.in', '+1234567805', 'IBM', 'Backend Developer', 110000.00, 'https://example.com/offer7.pdf', 'NA', 'NA', 'NA', 'NA'),
('Brian Adams', 'Information Technology', 2024, 'brian.a@vcet.edu.in', '+1234567806', 'NA', 'NA', NULL, 'NA', 'Cambridge University', 'UK', 'MS Cybersecurity', 'NA'),
('Olivia Martinez', 'Computer Science and Engineering (Data Science)', 2023, 'olivia.m@vcet.edu.in', '+1234567807', 'NA', 'NA', NULL, 'NA', 'ETH Zurich', 'Switzerland', 'MS AI', 'NA'),
('Kevin Harris', 'Computer Engineering', 2023, 'kevin.h@vcet.edu.in', '+1234567808', 'Facebook', 'Fullstack Developer', 125000.00, 'https://example.com/offer8.pdf', 'NA', 'NA', 'NA', 'NA'),
('Emma Clark', 'Information Technology', 2025, 'emma.c@vcet.edu.in', '+1234567809', 'NA', 'NA', NULL, 'NA', 'Princeton University', 'USA', 'MS Data Science', 'NA'),
('Daniel Lewis', 'Computer Science and Engineering (Data Science)', 2025, 'daniel.l@vcet.edu.in', '+1234567810', 'Oracle', 'Software Engineer', 120000.00, 'https://example.com/offer9.pdf', 'NA', 'NA', 'NA', 'NA'),
('Sophia Walker', 'Computer Engineering', 2024, 'sophia.w@vcet.edu.in', '+1234567811', 'NA', 'NA', NULL, 'NA', 'Yale University', 'USA', 'MS Software Engineering', 'NA'),
('Liam Hall', 'Information Technology', 2023, 'liam.h@vcet.edu.in', '+1234567812', 'Intel', 'Hardware Engineer', 115000.00, 'https://example.com/offer10.pdf', 'NA', 'NA', 'NA', 'NA'),
('Ava Young', 'Computer Science and Engineering (Data Science)', 2025, 'ava.y@vcet.edu.in', '+1234567813', 'NA', 'NA', NULL, 'NA', 'University of Melbourne', 'Australia', 'MS AI', 'NA'),
('Noah King', 'Computer Engineering', 2024, 'noah.k@vcet.edu.in', '+1234567814', 'NA', 'NA', NULL, 'NA', 'Technical University of Munich', 'Germany', 'MS Software Engineering', 'NA'),
('Mia Wright', 'Information Technology', 2025, 'mia.w@vcet.edu.in', '+1234567815', 'NA', 'NA', NULL, 'NA', 'University of Tokyo', 'Japan', 'MS Data Analytics', 'NA'),
('Prajwal Kanade', 'NA', 2025, 'prajwal@vcet.edu.in', 'NA', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'NA'),
('Garv Khemka', 'NA', 2025, 'garv@vcet.edu.in', 'NA', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'NA');
-- Insert placeholder admin (password will be set in dev-set-student.js)
INSERT INTO admins (email, password_hash) VALUES ('admin@vcet.edu.in', '');