import { Component, EventEmitter, Input, Output } from '@angular/core';
import { UserAvatar } from '../user-avatar/user-avatar';

@Component({
  standalone: true,
  imports: [UserAvatar],
  selector: 'app-post-card',
  styleUrl: './post-card.css',
  templateUrl: './post-card.html',
})
export class PostCard {
  @Input({ required: true }) authorName!: string;
  @Input({ required: true }) text!: string;
  @Input({ required: true }) likes!: number;
  @Input() authorSubtitle = '';
  @Input() avatar?: string;
  @Input() image?: string;
  @Input() imageAlt = '';
  @Input() caption = '';
  @Input() highlighted = false;
  @Input() liked = false;
  @Input() likeDisabled = false;

  @Output() like = new EventEmitter<void>();
}
