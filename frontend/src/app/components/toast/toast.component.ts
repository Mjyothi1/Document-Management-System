import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html'
})
export class ToastComponent implements OnInit {
  toasts: Toast[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.toastService.toasts$.subscribe(t => (this.toasts = t));
  }

  dismiss(id: number): void {
    this.toastService.remove(id);
  }

  icon(type: Toast['type']): string {
    const map: Record<Toast['type'], string> = {
      success: 'bi-check-circle-fill',
      danger:  'bi-exclamation-circle-fill',
      warning: 'bi-exclamation-triangle-fill',
      info:    'bi-info-circle-fill'
    };
    return map[type];
  }
}
