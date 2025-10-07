# Student Career Tracking Dashboard

A comprehensive full-stack web application for tracking student career outcomes including placements, higher studies, and startups. Built with React.js frontend, Node.js/Express.js backend, and MySQL database.

## Features

- **Real-time Dashboard**: Interactive overview with key statistics and visualizations
- **Advanced Filtering**: Filter students by passing year, department, career status, and search by name
- **Data Visualization**: 
  - Career distribution pie chart with department filtering
  - Department-wise career distribution bar chart
  - Real-time stats cards with percentages
- **Student Data Table**: Sortable, paginated table with detailed student information
- **Responsive Design**: Professional academic theme with navy blue color scheme
- **Mobile Friendly**: Responsive layout that works on all devices

## Tech Stack

- **Frontend**: React.js with Next.js 14, TypeScript
- **Backend**: Node.js with Next.js API Routes
- **Database**: MySQL with connection pooling
- **UI Components**: shadcn/ui with Radix UI primitives
- **Charts**: Recharts for data visualization
- **Styling**: Tailwind CSS v4 with custom design tokens

## Prerequisites

- Node.js 18+ 
- MySQL 8.0+
- npm or yarn package manager

## Installation & Setup

### 1. Clone and Install Dependencies

\`\`\`bash
# Clone the repository
git clone <repository-url>
cd student-career-dashboard

# Install dependencies
npm install
\`\`\`

### 2. Database Setup

1. **Create MySQL Database**:
   \`\`\`sql
   CREATE DATABASE student_project;
   \`\`\`

2. **Run Database Scripts**:
   Execute the SQL scripts in the `scripts/` folder in order:
   - `01-create-database-schema.sql` - Creates tables and indexes
   - `02-seed-sample-data.sql` - Inserts sample student data

### 3. Environment Configuration

1. **Copy Environment File**:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

2. **Configure Database Connection**:
   Update `.env` with your MySQL credentials:
   \`\`\`env
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=student_project
   NEXT_PUBLIC_API_URL=http://localhost:3000
   \`\`\`

### 4. Start the Application

\`\`\`bash
# Development mode
npm run dev

# Production build
npm run build
npm start
\`\`\`

The application will be available at `http://localhost:3000`

## API Endpoints

### Students API (`/api/students`)
- **GET**: Fetch students with filtering and pagination
- **Query Parameters**:
  - `passing_year` - Filter by graduation year
  - `department` - Filter by department
  - `is_placed` - Filter placed students (true/false)
  - `has_higher_studies` - Filter students in higher studies
  - `has_startup` - Filter students with startups
  - `search` - Search by student name
  - `page` - Page number for pagination
  - `limit` - Number of records per page

### Filters API (`/api/filters`)
- **GET**: Get unique values for filter dropdowns
- **Returns**: Available departments, passing years, companies, universities, startups

### Statistics API (`/api/stats`)
- **GET**: Get aggregated statistics and department-wise data
- **Supports**: Same filtering parameters as students API
- **Returns**: Total counts, career distribution, department-wise breakdown

## Database Schema

### Students Table
- `student_ID` (Primary Key)
- `Student_Name` - Full name
- `Student_Department` - Academic department
- `passing_year` - Graduation year
- `Email` - Contact email
- `Contact_Number` - Phone number
- `Placed_Company_Name` - Company name (if placed)
- `Designation` - Job title
- `package` - Salary package
- `Offer_Letter_Link` - Link to offer letter
- `Higher_Studies_University_Name` - University name
- `Higher_Studies_Country` - Country of study
- `Higher_Studies_Course_Name` - Course name
- `Startup_Name` - Startup name (if applicable)

## Key Features Explained

### Real-time Filtering
- All filters work together and update data instantly
- Debounced search prevents excessive API calls
- Filter state is managed centrally using custom hooks

### Data Visualization
- Interactive pie chart showing career distribution
- Department-wise bar chart with tooltips
- Charts update dynamically based on active filters
- Uses semantic color tokens for consistent theming

### Responsive Design
- Mobile-first approach with collapsible sidebar
- Table converts to card layout on smaller screens
- Professional academic theme with navy blue primary color

### Performance Optimizations
- Database connection pooling
- Indexed database queries for fast filtering
- Pagination to handle large datasets
- Debounced search input

## Customization

### Adding New Filters
1. Add filter parameter to API endpoints
2. Update `useFilters` hook
3. Add UI component in `QuickFilters`
4. Update database queries in API routes

### Modifying Charts
- Chart components are in `components/career-chart.tsx` and `components/department-chart.tsx`
- Colors are defined in `app/globals.css` as CSS custom properties
- Recharts configuration can be customized for different chart types

### Styling Changes
- Design tokens are in `app/globals.css`
- Component styles use Tailwind CSS classes
- Color scheme can be modified by updating CSS custom properties

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running and credentials are correct
- Check if database and tables exist
- Ensure MySQL user has proper permissions

### API Errors
- Check browser console for detailed error messages
- Verify API endpoints are accessible
- Check database connection in server logs

### Build Issues
- Clear `.next` folder and rebuild
- Verify all dependencies are installed
- Check TypeScript errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
