import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="flex items-center justify-center" [class]="containerClass">
      <div class="animate-spin rounded-full border-b-2" [class]="spinnerClass"></div>
      <span *ngIf="showText" class="ml-2 text-gray-600">{{ text }}</span>
    </div>
  `,
  styles: [`
    .animate-spin {
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() color: 'blue' | 'purple' | 'green' = 'blue';
  @Input() showText = false;
  @Input() text = 'Chargement...';
  @Input() fullScreen = false;

  get containerClass(): string {
    return this.fullScreen ? 'min-h-screen' : '';
  }

  get spinnerClass(): string {
    const sizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-8 w-8',
      lg: 'h-12 w-12'
    };

    const colorClasses = {
      blue: 'border-blue-600',
      purple: 'border-purple-600',
      green: 'border-green-600'
    };

    return `${sizeClasses[this.size]} ${colorClasses[this.color]}`;
  }
}
