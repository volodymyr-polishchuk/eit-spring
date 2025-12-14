import { Component, EventEmitter, Input, Output, OnInit, OnDestroy } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { Lesson } from '../../../shared/models/lesson';

@Component({
  selector: 'app-lesson-item',
  templateUrl: './lesson-item.component.html',
  styleUrls: ['./lesson-item.component.css'],
  standalone: true,
  imports: [MatDividerModule, MatButtonModule],
})
export class LessonItemComponent implements OnInit, OnDestroy {
  @Input({ required: true }) lesson!: Lesson;

  @Output() successful = new EventEmitter<Lesson>();
  @Output() delete = new EventEmitter<Lesson>();

  private createTimerTime!: Date;
  timeLine = '0:00';

  private updateTimerId: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.createTimerTime = new Date();
    this.updateTimerFn();
    this.updateTimerId = setInterval(() => this.updateTimerFn(), 1000);
  }

  ngOnDestroy(): void {
    if (this.updateTimerId !== null) {
      clearInterval(this.updateTimerId);
      this.updateTimerId = null;
    }
  }

  private static timeFormat(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs >= 10 ? secs : '0' + secs}`;
  }

  private updateTimerFn(): void {
    // lesson is required; this is safe.
    const elapsed = Math.floor((Date.now() - this.createTimerTime.getTime()) / 1000);
    this.timeLine = LessonItemComponent.timeFormat(this.lesson.timeToNowDifference + elapsed);
  }

  successfulLesson(): void {
    this.successful.emit(this.lesson);
  }

  deleteLesson(): void {
    if (confirm('Ви точно бажаєте відмінити заняття?\nВідновити інформацію не можливо')) {
      this.delete.emit(this.lesson);
    }
  }
}
