import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: '/students', pathMatch: 'full' },
  { path: 'students', loadChildren: () => import('./components/student-table/student-table.module').then(m => m.StudentTableModule) },
  { path: 'charts', loadChildren: () => import('./components/student-chart/student-chart.module').then(m => m.StudentChartModule) },
  { path: 'upload', loadChildren: () => import('./components/file-upload/file-upload.module').then(m => m.FileUploadModule) },
  { path: 'stats', loadChildren: () => import('./components/student-stats/student-stats.module').then(m => m.StudentStatsModule) }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }