import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './document-detail.component.html'
})
export class DocumentDetailComponent implements OnInit {
  document: any = null;
  loading  = true;
  error    = '';

  // Edit metadata
  editMode  = false;
  editName  = '';
  editTags  = '';
  editError = '';
  editSaving = false;

  // Version upload
  versionFile: File | null = null;
  versionLoading = false;
  versionError   = '';
  versionSuccess = '';

  // Share modal
  shareEmail      = '';
  sharePermission = 'VIEW';
  shareError      = '';
  shareSuccess    = '';
  shareLoading    = false;

  constructor(
    private docService: DocumentService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loading = true;
    this.docService.getDocument(id).subscribe({
      next: (res) => {
        this.document = res.document;
        this.loading  = false;
      },
      error: () => {
        this.error   = 'Failed to load document';
        this.loading = false;
      }
    });
  }

  get isOwner(): boolean {
    return this.document?.myPermission === 'OWNER';
  }

  get canEdit(): boolean {
    return this.document?.myPermission === 'OWNER' || this.document?.myPermission === 'EDIT';
  }

  // ── Metadata editing ──────────────────────────────────────
  startEdit(): void {
    this.editName = this.document.name;
    this.editTags = (this.document.tags ?? []).join(', ');
    this.editMode = true;
  }

  cancelEdit(): void { this.editMode = false; }

  saveEdit(): void {
    this.editSaving = true;
    this.editError  = '';
    this.docService.updateDocument(this.document._id, {
      name: this.editName,
      tags: this.editTags
    }).subscribe({
      next: (res) => {
        this.document.name = res.document.name;
        this.document.tags = res.document.tags;
        this.editMode      = false;
        this.editSaving    = false;
      },
      error: (err) => {
        this.editError  = err.error?.message || 'Update failed';
        this.editSaving = false;
      }
    });
  }

  // ── Star ─────────────────────────────────────────────────
  toggleStar(): void {
    this.docService.toggleStar(this.document._id).subscribe((res) => {
      this.document.isStarred = res.isStarred;
    });
  }

  // ── Download ─────────────────────────────────────────────
  download(): void {
    this.docService.downloadDocument(this.document._id, this.document.originalName || this.document.name);
  }

  downloadVersion(v: any): void {
    this.docService.downloadVersion(this.document._id, v._id, v.originalName || `v${v.versionNumber}`);
  }

  // ── New version ──────────────────────────────────────────
  onVersionFile(event: Event): void {
    this.versionFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  uploadVersion(): void {
    if (!this.versionFile) return;
    const fd = new FormData();
    fd.append('file', this.versionFile);

    this.versionLoading = true;
    this.versionError   = '';
    this.versionSuccess = '';

    this.docService.uploadVersion(this.document._id, fd).subscribe({
      next: (res) => {
        this.versionSuccess = `Version ${res.document.currentVersion} uploaded!`;
        this.versionLoading = false;
        this.versionFile    = null;
        this.load();
      },
      error: (err) => {
        this.versionError   = err.error?.message || 'Upload failed';
        this.versionLoading = false;
      }
    });
  }

  // ── Sharing ──────────────────────────────────────────────
  shareDoc(): void {
    if (!this.shareEmail) { this.shareError = 'Email is required'; return; }

    this.shareLoading = true;
    this.shareError   = '';
    this.shareSuccess = '';

    this.docService.shareDocument(this.document._id, this.shareEmail, this.sharePermission).subscribe({
      next: (res) => {
        this.shareSuccess = 'Shared successfully!';
        this.shareLoading = false;
        this.shareEmail   = '';
        this.document.sharedWith = res.sharedWith;
      },
      error: (err) => {
        this.shareError   = err.error?.message || 'Share failed';
        this.shareLoading = false;
      }
    });
  }

  updatePerm(userId: string, permission: string): void {
    this.docService.updatePermission(this.document._id, userId, permission).subscribe({
      next: (res) => { this.document.sharedWith = res.sharedWith; }
    });
  }

  removeAccess(userId: string): void {
    this.docService.removeAccess(this.document._id, userId).subscribe({
      next: () => {
        this.document.sharedWith = this.document.sharedWith.filter(
          (s: any) => s.user._id !== userId
        );
      }
    });
  }

  // ── Delete ────────────────────────────────────────────────
  deleteDoc(): void {
    if (!confirm('Delete this document and all its versions?')) return;
    this.docService.deleteDocument(this.document._id).subscribe({
      next: () => this.router.navigate(['/my-documents'])
    });
  }

  fileIcon(mimeType: string): string {
    if (!mimeType) return '📄';
    if (mimeType.includes('pdf'))   return '📕';
    if (mimeType.includes('image')) return '🖼️';
    if (mimeType.includes('word'))  return '📘';
    return '📄';
  }

  formatSize(bytes: number): string {
    if (!bytes) return '—';
    if (bytes < 1024)    return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
}
