import { Component, OnInit } from '@angular/core';
import { StudentService } from '../../services/student.service';
import { StudentStats, HighestMarksBySubject } from '../../models/student.model';

@Component({
  selector: 'app-student-stats',
  templateUrl: './student-stats.component.html',
  styleUrls: ['./student-stats.component.scss']
})
export class StudentStatsComponent implements OnInit {
  isLoading = false;
  studentStats: StudentStats | null = null;
  highestMarksData: HighestMarksBySubject[] = [];

  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.isLoading = true;
    
    // Load overall statistics
    this.studentService.getStudentStats().subscribe({
      next: (stats: StudentStats) => {
        this.studentStats = stats;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading student stats:', error);
        this.isLoading = false;
      }
    });

    // Load highest marks data
    this.studentService.getHighestMarksBySubject().subscribe({
      next: (data: HighestMarksBySubject[]) => {
        this.highestMarksData = data;
      },
      error: (error) => {
        console.error('Error loading highest marks:', error);
      }
    });
  }

  refreshStats(): void {
    this.loadStats();
  }

  getGradeColor(average: number): string {
    if (average >= 90) return '#4caf50'; // Green
    if (average >= 80) return '#8bc34a'; // Light Green
    if (average >= 70) return '#ffc107'; // Yellow
    if (average >= 60) return '#ff9800'; // Orange
    return '#f44336'; // Red
  }

  getGradeLabel(average: number): string {
    if (average >= 90) return 'A+';
    if (average >= 80) return 'A';
    if (average >= 70) return 'B';
    if (average >= 60) return 'C';
    return 'D';
  }
}