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

    let path = photo.split('\\').join('/');
    if (path.startsWith('./')) {
      let publicPath = path.slice(2);
      while (publicPath.startsWith('/')) {
        publicPath = publicPath.slice(1);
      }
      if (publicPath.startsWith('public/')) {
        path = `/${publicPath.slice(7)}`;
      }
    } else if (path.startsWith('public/')) {
      path = `/${path.slice(7)}`;
    }

    return path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')
      ? path
      : `/${path}`;
  }
}
