import { Component, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { StudentService } from '../../services/student.service';
import { StudentStats, HighestMarksBySubject } from '../../models/student.model';

@Component({
  selector: 'app-student-chart',
  templateUrl: './student-chart.component.html',
  styleUrls: ['./student-chart.component.scss']
})
export class StudentChartComponent implements OnInit {
  isLoading = false;
  
  // Chart configurations
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: true,
        text: 'Subject Average Marks'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Marks'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Subjects'
        }
      }
    }
  };

  public barChartType: ChartType = 'bar';
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Average Marks',
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }
    ]
  };

  // Highest marks chart
  public highestMarksChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: true,
        text: 'Highest Marks by Subject'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Marks'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Subjects'
        }
      }
    }
  };

  public highestMarksChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Highest Marks',
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1
      }
    ]
  };

  // Statistics data
  studentStats: StudentStats | null = null;
  highestMarksData: HighestMarksBySubject[] = [];

  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadChartData();
  }

  loadChartData(): void {
    this.isLoading = true;
    
    // Load subject averages
    this.studentService.getStudentStats().subscribe({
      next: (stats: StudentStats) => {
        this.studentStats = stats;
        this.updateAverageMarksChart(stats);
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
        this.updateHighestMarksChart(data);
      },
      error: (error) => {
        console.error('Error loading highest marks:', error);
      }
    });
  }

  private updateAverageMarksChart(stats: StudentStats): void {
    const labels = stats.subjectAverages.map(subject => subject._id);
    const data = stats.subjectAverages.map(subject => Math.round(subject.averageMarks * 100) / 100);

    this.barChartData = {
      labels: labels,
      datasets: [
        {
          data: data,
          label: 'Average Marks',
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }
      ]
    };
  }

  private updateHighestMarksChart(data: HighestMarksBySubject[]): void {
    const labels = data.map(item => item._id);
    const highestMarks = data.map(item => item.maxMarks);

    this.highestMarksChartData = {
      labels: labels,
      datasets: [
        {
          data: highestMarks,
          label: 'Highest Marks',
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1
        }
      ]
    };
  }

  refreshData(): void {
    this.loadChartData();
  }
}