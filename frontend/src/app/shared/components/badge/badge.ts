import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 'pending' | 'accepted' | 'declined' | 'ordered';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './badge.html',
  styleUrls: ['./badge.scss'],
})
export class BadgeComponent {
  @Input({ required: true }) label!: string;
  @Input() variant: BadgeVariant = 'pending';
}
