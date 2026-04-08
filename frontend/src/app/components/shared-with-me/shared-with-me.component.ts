import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-shared-with-me',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './shared-with-me.component.html'
})
export class SharedWithMeComponent implements OnInit {
  documents: any[] = [];
  search  = '';
  loading = true;
  total   = 0;
  page    = 1;
  pages   = 1;
  limit   = 10;

  constructor(private docService: DocumentService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.docService.getSharedWithMe(this.search, this.page, this.limit).subscribe({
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

  permBadge(perm: string): string {
    return perm === 'EDIT' ? 'bg-success' : 'bg-info text-dark';
  }

  fileIcon(mimeType: string): string {
    if (!mimeType) return '📄';
    if (mimeType.includes('pdf'))   return '📕';
    if (mimeType.includes('image')) return '🖼️';
    if (mimeType.includes('word'))  return '📘';
    return '📄';
  }

  pageRange(): number[] {
    return Array.from({ length: this.pages }, (_, i) => i + 1);
  }
}
