import { Component, Input } from '@angular/core';
import { LessonInHistory } from '../../../../shared/models/lesson_in_history';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-result-item',
  templateUrl: './result-item.component.html',
  styleUrls: ['./result-item.component.css'],
  standalone: true,
  imports: [MatDividerModule],
})
export class ResultItemComponent {
  @Input({ required: true }) lessonInHistory!: LessonInHistory;

  static timeFormat(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s >= 10 ? s : '0' + s}`;
  }

  getStartTime(): string {
    const d = this.lessonInHistory?.dateStart;
    return d instanceof Date && !isNaN(d.getTime())
      ? d.toLocaleTimeString('uk', { hour: 'numeric', minute: 'numeric' })
      : '--:--';
  }

  getEndTime(): string {
    const d = this.lessonInHistory?.dateEnd;
    return d instanceof Date && !isNaN(d.getTime())
      ? d.toLocaleTimeString('uk', { hour: 'numeric', minute: 'numeric' })
      : '--:--';
  }

  getDate(): string {
    const d = this.lessonInHistory?.dateStart;
    return d instanceof Date && !isNaN(d.getTime())
      ? d.toLocaleString('uk', { year: 'numeric', month: 'long', day: 'numeric' })
      : '--.--.----';
  }

  getSum(): string {
    const start = this.lessonInHistory?.dateStart;
    const end = this.lessonInHistory?.dateEnd;

    if (
      start instanceof Date && !isNaN(start.getTime()) &&
      end instanceof Date && !isNaN(end.getTime())
    ) {
      return ResultItemComponent.timeFormat(
        Math.floor((end.getTime() - start.getTime()) / 1000)
      );
    }

    return ResultItemComponent.timeFormat(this.lessonInHistory?.time ?? 0);
  }
}
