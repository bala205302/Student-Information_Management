import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { StudentService } from '../../services/student.service';
import { Student, StudentResponse } from '../../models/student.model';

@Component({
  selector: 'app-student-table',
  templateUrl: './student-table.component.html',
  styleUrls: ['./student-table.component.scss']
})
export class StudentTableComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = [
    'studentId', 
    'name', 
    'email', 
    'phone', 
    'dateOfBirth',
    'mathematics',
    'physics',
    'chemistry',
    'english',
    'computerScience',
    'averageMarks',
    'highestMark',
    'actions'
  ];

  dataSource = new MatTableDataSource<Student>();
  searchControl = new FormControl('');
  
  // Pagination
  totalItems = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 50];
  currentPage = 0;
  
  // Sorting
  sortBy = 'name';
  sortOrder = 'asc';
  
  // Loading state
  isLoading = false;
  
  // Search
  searchTerm = '';

  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadStudents();
    this.setupSearch();
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(searchTerm => {
        this.searchTerm = searchTerm || '';
        this.currentPage = 0;
        this.loadStudents();
      });
  }

  loadStudents(): void {
    this.isLoading = true;
    
    const params = {
      page: this.currentPage + 1,
      limit: this.pageSize,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
      search: this.searchTerm
    };

    this.studentService.getStudents(params).subscribe({
      next: (response: StudentResponse) => {
        this.dataSource.data = response.students;
        this.totalItems = response.pagination.totalItems;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading students:', error);
        this.isLoading = false;
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadStudents();
  }

  onSortChange(sort: Sort): void {
    this.sortBy = sort.active;
    this.sortOrder = sort.direction || 'asc';
    this.currentPage = 0;
    this.loadStudents();
  }

  getSubjectMark(student: Student, subjectName: string): number {
    const subject = student.subjects.find(s => s.name === subjectName);
    return subject ? subject.marks : 0;
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString();
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }
}