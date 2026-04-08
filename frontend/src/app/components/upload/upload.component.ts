import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './upload.component.html'
})
export class UploadComponent {
  name     = '';
  tagInput = '';
  tags: string[] = [];
  file: File | null = null;
  error    = '';
  loading  = false;

  constructor(
    private docService: DocumentService,
    private toast: ToastService,
    private router: Router
  ) {}

  // ── Tag chip input ─────────────────────────────────────────
  onTagKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.addTag();
    }
  }

  addTag(): void {
    const val = this.tagInput.trim().replace(/,$/, '');
    if (val && !this.tags.includes(val)) {
      this.tags.push(val);
    }
    this.tagInput = '';
  }

  removeTag(index: number): void {
    this.tags.splice(index, 1);
  }

  // ── File ──────────────────────────────────────────────────
  onFileChange(event: Event): void {
    this.file = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  // ── Submit ────────────────────────────────────────────────
  onSubmit(): void {
    if (!this.file)  { this.error = 'Please select a file'; return; }
    if (!this.name)  { this.error = 'Document name is required'; return; }

    // Add any pending tag that wasn't confirmed with Enter
    if (this.tagInput.trim()) this.addTag();

    const fd = new FormData();
    fd.append('file', this.file);
    fd.append('name', this.name);
    if (this.tags.length) fd.append('tags', this.tags.join(','));

    this.loading = true;
    this.error   = '';

    this.docService.uploadDocument(fd).subscribe({
      next: () => {
        this.toast.success('Document uploaded successfully!');
        this.router.navigate(['/my-documents']);
      },
      error: (err) => {
        this.error   = err.error?.message || 'Upload failed';
        this.loading = false;
      }
    });
  }
}
