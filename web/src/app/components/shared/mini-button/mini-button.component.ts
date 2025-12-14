import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-mini-button',
  templateUrl: './mini-button.component.html',
  styleUrls: ['./mini-button.component.css'],
  standalone: true,
})
export class MiniButtonComponent {
  @Input({ required: true }) value!: string;

  @Output() clicked = new EventEmitter<void>();
}
