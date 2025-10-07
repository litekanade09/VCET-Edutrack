-- Delete existing data to start fresh
DELETE FROM students;

-- Insert new data with specified departments and passing years
INSERT INTO students (
  Student_Name, Student_Department, passing_year, Email, Contact_Number,
  Placed_Company_Name, Designation, package, Offer_Letter_Link,
  Higher_Studies_University_Name, Higher_Studies_Country, Higher_Studies_Course_Name,
  Startup_Name
) VALUES
('John Smith', 'Computer Science and Engineering(Data Science)', 2023, 'john.smith@email.com', '+1234567890', 'Google', 'Software Engineer', 120000.00, 'https://example.com/offer1.pdf', 'NA', 'NA', 'NA', 'NA'),
('Sarah Johnson', 'Computer Engineering', 2024, 'sarah.j@email.com', '+1234567891', 'Microsoft', 'Data Scientist', 115000.00, 'https://example.com/offer2.pdf', 'NA', 'NA', 'NA', 'NA'),
('Mike Chen', 'Information Technology', 2025, 'mike.chen@email.com', '+1234567892', 'Amazon', 'Cloud Engineer', 110000.00, 'https://example.com/offer3.pdf', 'NA', 'NA', 'NA', 'NA'),
('Lisa Wang', 'Computer Science and Engineering(Data Science)', 2024, 'lisa.w@email.com', '+1234567895', 'NA', 'NA', NULL, 'NA', 'Stanford University', 'USA', 'MS Computer Science', 'NA'),
('David Brown', 'Information Technology', 2023, 'david.b@email.com', '+1234567896', 'NA', 'NA', NULL, 'NA', 'MIT', 'USA', 'MS Data Science', 'NA'),
('Maria Garcia', 'Computer Engineering', 2025, 'maria.g@email.com', '+1234567899', 'NA', 'NA', NULL, 'NA', 'NA', 'NA', 'NA', 'TechStart Solutions');