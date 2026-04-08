import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

const API       = 'http://localhost:5000/api/documents';
const ADMIN_API = 'http://localhost:5000/api/admin';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  constructor(private http: HttpClient) {}

  // ── My Documents ──────────────────────────────────────────
  getMyDocuments(search = '', page = 1, limit = 10): Observable<any> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) params = params.set('search', search);
    return this.http.get(API, { params });
  }

  // ── Shared With Me ─────────────────────────────────────────
  getSharedWithMe(search = '', page = 1, limit = 10): Observable<any> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) params = params.set('search', search);
    return this.http.get(`${API}/shared`, { params });
  }

  // ── Recent & Starred ──────────────────────────────────────
  getRecent(): Observable<any>  { return this.http.get(`${API}/recent`); }
  getStarred(): Observable<any> { return this.http.get(`${API}/starred`); }

  // ── Single Document ────────────────────────────────────────
  getDocument(id: string): Observable<any> { return this.http.get(`${API}/${id}`); }

  // ── Upload ────────────────────────────────────────────────
  uploadDocument(formData: FormData): Observable<any> {
    return this.http.post(`${API}/upload`, formData);
  }

  // ── Update ────────────────────────────────────────────────
  updateDocument(id: string, data: { name?: string; tags?: string }): Observable<any> {
    return this.http.put(`${API}/${id}`, data);
  }

  // ── Delete ────────────────────────────────────────────────
  deleteDocument(id: string): Observable<any> {
    return this.http.delete(`${API}/${id}`);
  }

  // ── Star ──────────────────────────────────────────────────
  toggleStar(id: string): Observable<any> {
    return this.http.put(`${API}/${id}/star`, {});
  }

  // ── Version Control ───────────────────────────────────────
  uploadVersion(id: string, formData: FormData): Observable<any> {
    return this.http.post(`${API}/${id}/version`, formData);
  }

  // ── Download ──────────────────────────────────────────────
  downloadDocument(id: string, filename: string): void {
    this.http.get(`${API}/${id}/download`, { responseType: 'blob' })
      .subscribe(blob => this.triggerDownload(blob, filename));
  }

  downloadVersion(docId: string, versionId: string, filename: string): void {
    this.http.get(`${API}/${docId}/versions/${versionId}/download`, { responseType: 'blob' })
      .subscribe(blob => this.triggerDownload(blob, filename));
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  // ── Sharing ───────────────────────────────────────────────
  shareDocument(id: string, email: string, permission: string): Observable<any> {
    return this.http.post(`${API}/${id}/share`, { email, permission });
  }

  updatePermission(id: string, userId: string, permission: string): Observable<any> {
    return this.http.put(`${API}/${id}/share/${userId}`, { permission });
  }

  removeAccess(id: string, userId: string): Observable<any> {
    return this.http.delete(`${API}/${id}/share/${userId}`);
  }

  // ── Admin ─────────────────────────────────────────────────
  getAdminStats(): Observable<any> { return this.http.get(`${ADMIN_API}/stats`); }

  getAdminUsers(): Observable<any> { return this.http.get(`${ADMIN_API}/users`); }

  getAdminDocuments(search = '', page = 1, limit = 15): Observable<any> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) params = params.set('search', search);
    return this.http.get(`${ADMIN_API}/documents`, { params });
  }

  adminDeleteUser(id: string): Observable<any> {
    return this.http.delete(`${ADMIN_API}/users/${id}`);
  }

  adminDeleteDocument(id: string): Observable<any> {
    return this.http.delete(`${ADMIN_API}/documents/${id}`);
  }
}
