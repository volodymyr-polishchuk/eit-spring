import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Lesson } from '../../../shared/models/lesson';
import { LessonItemComponent } from '../lesson-item/lesson-item.component';

@Component({
  selector: 'app-active-lessons',
  templateUrl: './active-lessons.component.html',
  styleUrls: ['./active-lessons.component.css'],
  standalone: true,
  imports: [
    MatCardModule,
    LessonItemComponent
  ]
})
export class ActiveLessonsComponent {
  @Input() lessons: Lesson[] = [];
  @Input() loadData = false;

  @Output() successfulLesson = new EventEmitter<Lesson>();
  @Output() deleteLesson = new EventEmitter<Lesson>();
}
