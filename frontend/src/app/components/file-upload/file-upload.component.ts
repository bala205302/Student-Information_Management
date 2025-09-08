import { Component, OnInit } from '@angular/core';
import { UploadService, UploadResponse } from '../../services/upload.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent implements OnInit {
  selectedFile: File | null = null;
  isUploading = false;
  uploadResult: UploadResponse | null = null;
  allowedFileTypes = ['.xlsx', '.xls', '.csv'];
  maxFileSize = 5 * 1024 * 1024; // 5MB

  constructor(
    private uploadService: UploadService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    
    if (file) {
      // Validate file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!this.allowedFileTypes.includes(fileExtension)) {
        this.snackBar.open('Please select a valid Excel (.xlsx, .xls) or CSV file', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        return;
      }

      // Validate file size
      if (file.size > this.maxFileSize) {
        this.snackBar.open('File size must be less than 5MB', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        return;
      }

      this.selectedFile = file;
      this.uploadResult = null;
    }
  }

  uploadFile(): void {
    if (!this.selectedFile) {
      this.snackBar.open('Please select a file first', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.isUploading = true;
    this.uploadResult = null;

    this.uploadService.uploadFile(this.selectedFile).subscribe({
      next: (response: UploadResponse) => {
        this.uploadResult = response;
        this.isUploading = false;
        
        this.snackBar.open(
          `File processed successfully! ${response.summary.successful} records processed.`,
          'Close',
          {
            duration: 5000,
            panelClass: ['success-snackbar']
          }
        );
      },
      error: (error) => {
        this.isUploading = false;
        console.error('Upload error:', error);
        
        this.snackBar.open(
          `Upload failed: ${error.error?.error || error.message}`,
          'Close',
          {
            duration: 5000,
            panelClass: ['error-snackbar']
          }
        );
      }
    });
  }

  downloadTemplate(): void {
    this.uploadService.downloadTemplate().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'student_template.xlsx';
        link.click();
        window.URL.revokeObjectURL(url);
        
        this.snackBar.open('Template downloaded successfully', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
      },
      error: (error) => {
        console.error('Download error:', error);
        this.snackBar.open('Failed to download template', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  clearFile(): void {
    this.selectedFile = null;
    this.uploadResult = null;
    
    // Reset file input
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}