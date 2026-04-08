import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './upload.component.html'
})
export class UploadComponent {
  name    = '';
  tags    = '';
  file: File | null = null;
  error   = '';
  loading = false;

  constructor(private docService: DocumentService, private router: Router) {}

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
  }

  onSubmit(): void {
    if (!this.file) { this.error = 'Please select a file'; return; }
    if (!this.name) { this.error = 'Document name is required'; return; }

    const fd = new FormData();
    fd.append('file', this.file);
    fd.append('name', this.name);
    if (this.tags) fd.append('tags', this.tags);

    this.loading = true;
    this.error   = '';

    this.docService.uploadDocument(fd).subscribe({
      next: () => this.router.navigate(['/my-documents']),
      error: (err) => {
        this.error   = err.error?.message || 'Upload failed';
        this.loading = false;
      }
    });
  }
}
