import { Component, Input, OnChanges } from '@angular/core';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  styleUrl: './user-avatar.css',
  templateUrl: './user-avatar.html',
})
export class UserAvatar implements OnChanges {
  @Input() name = '';
  @Input() photo?: string | null;
  @Input() size = 28;
  @Input() mobileSize?: number;

  imageFailed = false;

  ngOnChanges(): void {
    this.imageFailed = false;
  }

  get initial(): string {
    return this.name.trim().charAt(0).toLocaleUpperCase() || '?';
  }

  get photoSrc(): string | undefined {
    const photo = this.photo?.trim();
    if (!photo) {
      return undefined;
    }

    const path = photo
      .replace(/\\/g, '/')
      .replace(/^\.\/+public\//, '/')
      .replace(/^public\//, '/');

    return /^https?:\/\//.test(path) || path.startsWith('/')
      ? path
      : `/${path}`;
  }
}
