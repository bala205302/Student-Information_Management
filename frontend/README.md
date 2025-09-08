# Student Information System - Frontend (Angular 14)

## Features

- Angular Material Design components
- Responsive table with sorting, pagination, and search
- Interactive bar charts using Chart.js
- File upload interface for Excel/CSV files
- Statistics dashboard

 Components

 Student Table ('/students')
- Material table with sortable columns
- search functionality
- Pagination with customizable page
- Indicators for high marks

 Charts
- Charts for subject averages
- Highest marks
- Overall performance data
- Chart controls

 File Upload
- Drag-and-drop file
- File validation
- Template download functionality

## Services

### StudentService
student-related API calls:
- 'getStudents()' - Get paginated student list
- 'getStudentStats()' - Get statistics
- 'getHighestMarksBySubject()' - Get top performers

### UploadService
file upload operations:
- 'uploadFile()' - Upload Excel/CSV files
- 'downloadTemplate()' - Download template file