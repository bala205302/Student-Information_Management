import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

// Angular Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

// Chart.js
import { NgChartsModule } from 'ng2-charts';

import { StudentChartComponent } from './student-chart.component';

const routes: Routes = [
  { path: '', component: StudentChartComponent }
];

@NgModule({
  declarations: [
    StudentChartComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    
    // Angular Material
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    
    // Charts
    NgChartsModule
  ]
})
export class StudentChartModule { }