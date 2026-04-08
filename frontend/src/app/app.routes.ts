import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  // Public routes
  { path: 'login',    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent) },

  // Protected routes
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'my-documents',
    canActivate: [authGuard],
    loadComponent: () => import('./components/my-documents/my-documents.component').then(m => m.MyDocumentsComponent)
  },
  {
    path: 'shared-with-me',
    canActivate: [authGuard],
    loadComponent: () => import('./components/shared-with-me/shared-with-me.component').then(m => m.SharedWithMeComponent)
  },
  {
    path: 'upload',
    canActivate: [authGuard],
    loadComponent: () => import('./components/upload/upload.component').then(m => m.UploadComponent)
  },
  {
    path: 'document/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/document-detail/document-detail.component').then(m => m.DocumentDetailComponent)
  },

  { path: '**', redirectTo: 'dashboard' }
];
