import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Subject } from '../../../shared/models/subject';

@Component({
  selector: 'app-hint',
  templateUrl: './hint.component.html',
  styleUrls: ['./hint.component.css'],
  standalone: true,
  imports: [MatCardModule],
})
export class HintComponent {
  @Input() subjects: Subject[] = [];
}
