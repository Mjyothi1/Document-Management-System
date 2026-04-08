import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './admin.component.html'
})
export class AdminComponent implements OnInit {
  stats: any = null;
  users:     any[] = [];
  documents: any[] = [];

  docSearch = '';
  docPage   = 1;
  docPages  = 1;
  docTotal  = 0;

  activeTab: 'users' | 'documents' = 'users';
  loading = true;

  constructor(
    private docService: DocumentService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadUsers();
    this.loadDocuments();
  }

  loadStats(): void {
    this.docService.getAdminStats().subscribe({
      next: (res) => { this.stats = res; }
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.docService.getAdminUsers().subscribe({
      next: (res) => { this.users = res.users; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  loadDocuments(): void {
    this.docService.getAdminDocuments(this.docSearch, this.docPage).subscribe({
      next: (res) => {
        this.documents = res.documents;
        this.docTotal  = res.total;
        this.docPages  = res.pages;
      }
    });
  }

  searchDocs(): void { this.docPage = 1; this.loadDocuments(); }

  goDocPage(p: number): void {
    if (p < 1 || p > this.docPages) return;
    this.docPage = p;
    this.loadDocuments();
  }

  deleteUser(id: string, name: string): void {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    this.docService.adminDeleteUser(id).subscribe({
      next: () => {
        this.toast.success(`User "${name}" deleted`);
        this.users = this.users.filter(u => u._id !== id);
        this.loadStats();
      },
      error: (err) => this.toast.error(err.error?.message || 'Delete failed')
    });
  }

  deleteDoc(id: string, name: string): void {
    if (!confirm(`Force delete "${name}"?`)) return;
    this.docService.adminDeleteDocument(id).subscribe({
      next: () => {
        this.toast.success(`Document "${name}" deleted`);
        this.documents = this.documents.filter(d => d._id !== id);
        this.loadStats();
      },
      error: (err) => this.toast.error(err.error?.message || 'Delete failed')
    });
  }

  docPageRange(): number[] {
    return Array.from({ length: this.docPages }, (_, i) => i + 1);
  }

  formatSize(bytes: number): string {
    if (!bytes)          return '—';
    if (bytes < 1024)    return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
}
