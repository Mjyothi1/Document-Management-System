import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  recent:  any[] = [];
  starred: any[] = [];
  loading = true;
  userName = '';

  constructor(
    private docService: DocumentService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.userName = this.auth.currentUser?.name ?? '';
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.docService.getRecent().subscribe({
      next: (res) => { this.recent = res.recent; this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.docService.getStarred().subscribe({
      next: (res) => { this.starred = res.documents; }
    });
  }

  toggleStar(doc: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.docService.toggleStar(doc._id).subscribe((res) => {
      doc.isStarred = res.isStarred;
      this.loadData();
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
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
}
