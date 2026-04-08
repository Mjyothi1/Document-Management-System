import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-my-documents',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './my-documents.component.html'
})
export class MyDocumentsComponent implements OnInit {
  documents: any[] = [];
  search  = '';
  loading = true;
  total   = 0;
  page    = 1;
  pages   = 1;
  limit   = 10;

  deleteConfirmId: string | null = null;

  constructor(private docService: DocumentService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.docService.getMyDocuments(this.search, this.page, this.limit).subscribe({
      next: (res) => {
        this.documents = res.documents;
        this.total     = res.total;
        this.pages     = res.pages;
        this.loading   = false;
      },
      error: () => { this.loading = false; }
    });
  }

  onSearch(): void { this.page = 1; this.load(); }

  goPage(p: number): void {
    if (p < 1 || p > this.pages) return;
    this.page = p;
    this.load();
  }

  toggleStar(doc: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.docService.toggleStar(doc._id).subscribe((res) => {
      doc.isStarred = res.isStarred;
    });
  }

  confirmDelete(id: string): void { this.deleteConfirmId = id; }
  cancelDelete(): void            { this.deleteConfirmId = null; }

  deleteDoc(id: string): void {
    this.docService.deleteDocument(id).subscribe({
      next: () => {
        this.deleteConfirmId = null;
        this.load();
      }
    });
  }

  fileIcon(mimeType: string): string {
    if (!mimeType) return '📄';
    if (mimeType.includes('pdf'))   return '📕';
    if (mimeType.includes('image')) return '🖼️';
    if (mimeType.includes('word'))  return '📘';
    if (mimeType.includes('sheet') || mimeType.includes('excel')) return '📗';
    return '📄';
  }

  formatSize(bytes: number): string {
    if (!bytes) return '—';
    if (bytes < 1024)    return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  pageRange(): number[] {
    return Array.from({ length: this.pages }, (_, i) => i + 1);
  }
}
