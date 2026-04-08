import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DocumentService } from '../../core/services/document.service';
import { ToastService } from '../../core/services/toast.service';

const UPLOADS_BASE = 'http://localhost:5000/uploads';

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
  editMode   = false;
  editName   = '';
  editTags: string[]  = [];
  editTagInput = '';
  editSaving = false;

  // Version upload
  versionFile: File | null = null;
  versionLoading = false;

  // Share modal
  shareEmail      = '';
  sharePermission = 'VIEW';
  shareLoading    = false;

  // File preview
  showPreview  = false;
  previewUrl   = '';
  isImage      = false;
  isPdf        = false;

  constructor(
    private docService: DocumentService,
    private toast: ToastService,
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
        this.document  = res.document;
        this.loading   = false;
        this.previewUrl = `${UPLOADS_BASE}/${this.document.filePath}`;
        this.isImage   = (this.document.mimeType || '').startsWith('image/');
        this.isPdf     = this.document.mimeType === 'application/pdf';
      },
      error: () => {
        this.error   = 'Failed to load document';
        this.loading = false;
      }
    });
  }

  get isOwner(): boolean { return this.document?.myPermission === 'OWNER'; }
  get canEdit(): boolean {
    return this.document?.myPermission === 'OWNER' || this.document?.myPermission === 'EDIT';
  }

  // ── Metadata editing ──────────────────────────────────────
  startEdit(): void {
    this.editName     = this.document.name;
    this.editTags     = [...(this.document.tags ?? [])];
    this.editTagInput = '';
    this.editMode     = true;
  }
  cancelEdit(): void { this.editMode = false; }

  addEditTag(): void {
    const val = this.editTagInput.trim().replace(/,$/, '');
    if (val && !this.editTags.includes(val)) this.editTags.push(val);
    this.editTagInput = '';
  }
  onEditTagKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); this.addEditTag(); }
  }
  removeEditTag(i: number): void { this.editTags.splice(i, 1); }

  saveEdit(): void {
    this.editSaving = true;
    this.docService.updateDocument(this.document._id, {
      name: this.editName,
      tags: this.editTags.join(',')
    }).subscribe({
      next: (res) => {
        this.document.name = res.document.name;
        this.document.tags = res.document.tags;
        this.editMode      = false;
        this.editSaving    = false;
        this.toast.success('Document updated');
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Update failed');
        this.editSaving = false;
      }
    });
  }

  // ── Star ─────────────────────────────────────────────────
  toggleStar(): void {
    this.docService.toggleStar(this.document._id).subscribe((res) => {
      this.document.isStarred = res.isStarred;
      this.toast.info(res.isStarred ? 'Added to Starred' : 'Removed from Starred');
    });
  }

  // ── Download ─────────────────────────────────────────────
  download(): void {
    this.docService.downloadDocument(
      this.document._id,
      this.document.originalName || this.document.name
    );
  }
  downloadVersion(v: any): void {
    this.docService.downloadVersion(
      this.document._id, v._id,
      v.originalName || `v${v.versionNumber}-${this.document.name}`
    );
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
    this.docService.uploadVersion(this.document._id, fd).subscribe({
      next: (res) => {
        this.toast.success(`Version ${res.document.currentVersion} uploaded!`);
        this.versionLoading = false;
        this.versionFile    = null;
        this.load();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Version upload failed');
        this.versionLoading = false;
      }
    });
  }

  // ── Sharing ──────────────────────────────────────────────
  shareDoc(): void {
    if (!this.shareEmail) { this.toast.warn('Please enter an email'); return; }
    this.shareLoading = true;
    this.docService.shareDocument(this.document._id, this.shareEmail, this.sharePermission).subscribe({
      next: (res) => {
        this.toast.success('Document shared successfully!');
        this.shareLoading = false;
        this.shareEmail   = '';
        this.document.sharedWith = res.sharedWith;
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Share failed');
        this.shareLoading = false;
      }
    });
  }

  updatePerm(userId: string, permission: string): void {
    this.docService.updatePermission(this.document._id, userId, permission).subscribe({
      next: (res) => {
        this.document.sharedWith = res.sharedWith;
        this.toast.success('Permission updated');
      }
    });
  }

  removeAccess(userId: string): void {
    this.docService.removeAccess(this.document._id, userId).subscribe({
      next: () => {
        this.document.sharedWith = this.document.sharedWith.filter(
          (s: any) => s.user._id !== userId
        );
        this.toast.success('Access removed');
      }
    });
  }

  // ── Delete ────────────────────────────────────────────────
  deleteDoc(): void {
    if (!confirm('Delete this document and all its versions?')) return;
    this.docService.deleteDocument(this.document._id).subscribe({
      next: () => {
        this.toast.success('Document deleted');
        this.router.navigate(['/my-documents']);
      }
    });
  }

  // ── Helpers ───────────────────────────────────────────────
  fileIcon(mimeType: string): string {
    if (!mimeType)                      return 'bi-file-earmark';
    if (mimeType.includes('pdf'))       return 'bi-file-earmark-pdf text-danger';
    if (mimeType.startsWith('image/'))  return 'bi-file-earmark-image text-success';
    if (mimeType.includes('word'))      return 'bi-file-earmark-word text-primary';
    if (mimeType.includes('sheet') || mimeType.includes('excel'))
                                        return 'bi-file-earmark-excel text-success';
    if (mimeType.includes('text'))      return 'bi-file-earmark-text text-secondary';
    return 'bi-file-earmark';
  }

  formatSize(bytes: number): string {
    if (!bytes)       return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
}
