import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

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

  // Stats
  myDocCount     = 0;
  sharedCount    = 0;
  starredCount   = 0;

  constructor(
    private docService: DocumentService,
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.userName = this.auth.currentUser?.name ?? '';
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;

    // Recent
    this.docService.getRecent().subscribe({
      next: (res) => { this.recent = res.recent; this.loading = false; },
      error: ()  => { this.loading = false; }
    });

    // Starred
    this.docService.getStarred().subscribe({
      next: (res) => {
        this.starred     = res.documents;
        this.starredCount = res.documents.length;
      }
    });

    // My docs count
    this.docService.getMyDocuments('', 1, 1).subscribe({
      next: (res) => { this.myDocCount = res.total; }
    });

    // Shared with me count
    this.docService.getSharedWithMe('', 1, 1).subscribe({
      next: (res) => { this.sharedCount = res.total; }
    });
  }

  toggleStar(doc: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.docService.toggleStar(doc._id).subscribe((res) => {
      doc.isStarred = res.isStarred;
      this.toast.info(res.isStarred ? 'Added to Starred' : 'Removed from Starred');
      this.loadAll();
    });
  }

  fileIconClass(mimeType: string): string {
    if (!mimeType)                      return 'bi-file-earmark text-secondary';
    if (mimeType.includes('pdf'))       return 'bi-file-earmark-pdf text-danger';
    if (mimeType.startsWith('image/'))  return 'bi-file-earmark-image text-success';
    if (mimeType.includes('word'))      return 'bi-file-earmark-word text-primary';
    if (mimeType.includes('sheet') || mimeType.includes('excel'))
                                        return 'bi-file-earmark-excel text-success';
    return 'bi-file-earmark text-secondary';
  }

  formatSize(bytes: number): string {
    if (!bytes)          return '—';
    if (bytes < 1024)    return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
}
