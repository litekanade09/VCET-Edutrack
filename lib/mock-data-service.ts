// Mock data service to simulate real-time updates
import { EventEmitter } from 'events';

export interface Student {
  student_ID: number;
  Student_Name: string;
  Student_Department: string;
  passing_year: number;
  Email: string;
  Contact_Number: string;
  Placed_Company_Name?: string;
  Designation?: string;
  package?: number;
  Higher_Studies_University_Name?: string;
  Higher_Studies_Course_Name?: string;
  Higher_Studies_Country?: string;
  Startup_Name?: string;
  lastUpdated?: Date;
}

class MockDataService extends EventEmitter {
  private students: Student[] = [
    { student_ID: 1, Student_Name: 'John Doe', Student_Department: 'Computer Science', passing_year: 2023, Email: 'john@example.com', Contact_Number: '1234567890', Placed_Company_Name: 'Google', Designation: 'Software Engineer', package: 1200000 },
    { student_ID: 2, Student_Name: 'Jane Smith', Student_Department: 'Computer Science', passing_year: 2023, Email: 'jane@example.com', Contact_Number: '2345678901', Placed_Company_Name: 'Microsoft', Designation: 'Product Manager', package: 1100000 },
    { student_ID: 3, Student_Name: 'Bob Johnson', Student_Department: 'Computer Science', passing_year: 2022, Email: 'bob@example.com', Contact_Number: '3456789012', Higher_Studies_University_Name: 'Stanford', Higher_Studies_Course_Name: 'MS in AI', Higher_Studies_Country: 'USA' },
    { student_ID: 4, Student_Name: 'Alice Brown', Student_Department: 'Computer Science', passing_year: 2022, Email: 'alice@example.com', Contact_Number: '4567890123', Startup_Name: 'TechInnovate' },
    { student_ID: 5, Student_Name: 'Charlie Wilson', Student_Department: 'Electronics', passing_year: 2023, Email: 'charlie@example.com', Contact_Number: '5678901234', Placed_Company_Name: 'Intel', Designation: 'Hardware Engineer', package: 950000 },
    { student_ID: 6, Student_Name: 'Diana Miller', Student_Department: 'Electronics', passing_year: 2023, Email: 'diana@example.com', Contact_Number: '6789012345', Higher_Studies_University_Name: 'MIT', Higher_Studies_Course_Name: 'MS in Robotics', Higher_Studies_Country: 'USA' },
    { student_ID: 7, Student_Name: 'Edward Davis', Student_Department: 'Electronics', passing_year: 2022, Email: 'edward@example.com', Contact_Number: '7890123456', Startup_Name: 'CircuitLabs' },
    { student_ID: 8, Student_Name: 'Frank Thomas', Student_Department: 'Mechanical', passing_year: 2023, Email: 'frank@example.com', Contact_Number: '8901234567', Placed_Company_Name: 'Tesla', Designation: 'Mechanical Engineer', package: 1050000 },
    { student_ID: 9, Student_Name: 'Grace Lee', Student_Department: 'Mechanical', passing_year: 2022, Email: 'grace@example.com', Contact_Number: '9012345678', Higher_Studies_University_Name: 'Caltech', Higher_Studies_Course_Name: 'MS in Robotics', Higher_Studies_Country: 'USA' },
    { student_ID: 10, Student_Name: 'Henry White', Student_Department: 'Civil', passing_year: 2023, Email: 'henry@example.com', Contact_Number: '0123456789', Placed_Company_Name: 'BuildCorp', Designation: 'Civil Engineer', package: 850000 }
  ];

  private updateInterval: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor() {
    super();
    // Mark all students with current timestamp
    this.students = this.students.map(student => ({
      ...student,
      lastUpdated: new Date()
    }));
  }

  // Get all students with optional filtering
  getStudents(filters?: any): Student[] {
    let filteredData = [...this.students];
    
    if (filters) {
      // Filter by passing year
      if (filters.passingYear && filters.passingYear !== "all") {
        filteredData = filteredData.filter(student => 
          student.passing_year.toString() === filters.passingYear
        );
      }
      
      // Filter by department
      if (filters.department && filters.department !== "all") {
        filteredData = filteredData.filter(student => 
          student.Student_Department === filters.department
        );
      }
      
      // Filter by placement status
      if (filters.isPlaced) {
        filteredData = filteredData.filter(student => 
          student.Placed_Company_Name !== undefined && student.Placed_Company_Name !== ""
        );
      }
      
      // Filter by higher studies
      if (filters.hasHigherStudies) {
        filteredData = filteredData.filter(student => 
          student.Higher_Studies_University_Name !== undefined && student.Higher_Studies_University_Name !== ""
        );
      }
      
      // Filter by startup
      if (filters.hasStartup) {
        filteredData = filteredData.filter(student => 
          student.Startup_Name !== undefined && student.Startup_Name !== ""
        );
      }
      
      // Filter by search term
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredData = filteredData.filter(student => 
          student.Student_Name.toLowerCase().includes(searchTerm) ||
          student.Student_Department.toLowerCase().includes(searchTerm) ||
          (student.Placed_Company_Name && student.Placed_Company_Name.toLowerCase().includes(searchTerm)) ||
          (student.Higher_Studies_University_Name && student.Higher_Studies_University_Name.toLowerCase().includes(searchTerm)) ||
          (student.Startup_Name && student.Startup_Name.toLowerCase().includes(searchTerm))
        );
      }
    }
    
    return filteredData;
  }

  // Start simulating real-time updates
  startRealTimeUpdates(intervalMs = 5000) {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.updateInterval = setInterval(() => {
      this.simulateDataChange();
    }, intervalMs);
  }

  // Stop simulating real-time updates
  stopRealTimeUpdates() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.isRunning = false;
  }

  // Simulate a random data change
  private simulateDataChange() {
    const changeTypes = ['update', 'add', 'remove'];
    const changeType = changeTypes[Math.floor(Math.random() * changeTypes.length)];
    
    switch (changeType) {
      case 'update':
        this.simulateStudentUpdate();
        break;
      case 'add':
        this.simulateStudentAddition();
        break;
      case 'remove':
        this.simulateStudentRemoval();
        break;
    }
  }

  // Simulate updating an existing student
  private simulateStudentUpdate() {
    if (this.students.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * this.students.length);
    const studentToUpdate = { ...this.students[randomIndex] };
    
    // Randomly update one of these fields
    const updateFields = ['Placed_Company_Name', 'Higher_Studies_University_Name', 'Startup_Name', 'package'];
    const fieldToUpdate = updateFields[Math.floor(Math.random() * updateFields.length)];
    
    switch (fieldToUpdate) {
      case 'Placed_Company_Name':
        const companies = ['Google', 'Microsoft', 'Amazon', 'Apple', 'Meta', 'Netflix', 'Tesla'];
        studentToUpdate.Placed_Company_Name = companies[Math.floor(Math.random() * companies.length)];
        studentToUpdate.Higher_Studies_University_Name = undefined;
        studentToUpdate.Higher_Studies_Course_Name = undefined;
        studentToUpdate.Higher_Studies_Country = undefined;
        studentToUpdate.Startup_Name = undefined;
        break;
      case 'Higher_Studies_University_Name':
        const universities = ['Stanford', 'MIT', 'Harvard', 'Caltech', 'Oxford', 'Cambridge'];
        studentToUpdate.Higher_Studies_University_Name = universities[Math.floor(Math.random() * universities.length)];
        studentToUpdate.Higher_Studies_Course_Name = 'MS in ' + ['AI', 'Data Science', 'Robotics', 'Computer Science'][Math.floor(Math.random() * 4)];
        studentToUpdate.Higher_Studies_Country = ['USA', 'UK', 'Canada', 'Australia'][Math.floor(Math.random() * 4)];
        studentToUpdate.Placed_Company_Name = undefined;
        studentToUpdate.Designation = undefined;
        studentToUpdate.package = undefined;
        studentToUpdate.Startup_Name = undefined;
        break;
      case 'Startup_Name':
        const startups = ['TechInnovate', 'CircuitLabs', 'DataMinds', 'CloudScale', 'AIVentures'];
        studentToUpdate.Startup_Name = startups[Math.floor(Math.random() * startups.length)];
        studentToUpdate.Placed_Company_Name = undefined;
        studentToUpdate.Designation = undefined;
        studentToUpdate.package = undefined;
        studentToUpdate.Higher_Studies_University_Name = undefined;
        studentToUpdate.Higher_Studies_Course_Name = undefined;
        studentToUpdate.Higher_Studies_Country = undefined;
        break;
      case 'package':
        if (studentToUpdate.Placed_Company_Name) {
          studentToUpdate.package = Math.floor(Math.random() * 1000000) + 500000;
        }
        break;
    }
    
    studentToUpdate.lastUpdated = new Date();
    
    // Update the student in the array
    this.students[randomIndex] = studentToUpdate;
    
    // Emit the update event
    this.emit('update', { type: 'update', data: studentToUpdate });
  }

  // Simulate adding a new student
  private simulateStudentAddition() {
    const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil'];
    const passingYears = [2022, 2023];
    
    const newId = Math.max(...this.students.map(s => s.student_ID)) + 1;
    
    const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery'];
    const lastNames = ['Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez'];
    
    const newStudent: Student = {
      student_ID: newId,
      Student_Name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      Student_Department: departments[Math.floor(Math.random() * departments.length)],
      passing_year: passingYears[Math.floor(Math.random() * passingYears.length)],
      Email: `student${newId}@example.com`,
      Contact_Number: Math.floor(Math.random() * 9000000000 + 1000000000).toString(),
      lastUpdated: new Date()
    };
    
    // Randomly assign a career path
    const careerPath = Math.floor(Math.random() * 3);
    if (careerPath === 0) {
      const companies = ['Google', 'Microsoft', 'Amazon', 'Apple', 'Meta', 'Netflix', 'Tesla'];
      newStudent.Placed_Company_Name = companies[Math.floor(Math.random() * companies.length)];
      newStudent.Designation = ['Software Engineer', 'Product Manager', 'Data Scientist', 'UX Designer'][Math.floor(Math.random() * 4)];
      newStudent.package = Math.floor(Math.random() * 1000000) + 500000;
    } else if (careerPath === 1) {
      const universities = ['Stanford', 'MIT', 'Harvard', 'Caltech', 'Oxford', 'Cambridge'];
      newStudent.Higher_Studies_University_Name = universities[Math.floor(Math.random() * universities.length)];
      newStudent.Higher_Studies_Course_Name = 'MS in ' + ['AI', 'Data Science', 'Robotics', 'Computer Science'][Math.floor(Math.random() * 4)];
      newStudent.Higher_Studies_Country = ['USA', 'UK', 'Canada', 'Australia'][Math.floor(Math.random() * 4)];
    } else {
      const startups = ['TechInnovate', 'CircuitLabs', 'DataMinds', 'CloudScale', 'AIVentures'];
      newStudent.Startup_Name = startups[Math.floor(Math.random() * startups.length)];
    }
    
    // Add the new student to the array
    this.students.push(newStudent);
    
    // Emit the add event
    this.emit('update', { type: 'add', data: newStudent });
  }

  // Simulate removing a student
  private simulateStudentRemoval() {
    if (this.students.length <= 5) return; // Keep at least 5 students
    
    const randomIndex = Math.floor(Math.random() * this.students.length);
    const removedStudent = this.students[randomIndex];
    
    // Remove the student from the array
    this.students.splice(randomIndex, 1);
    
    // Emit the remove event
    this.emit('update', { type: 'remove', data: removedStudent });
  }
}

// Export a singleton instance
export const mockDataService = new MockDataService();