import { Component, OnInit, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { Lesson } from '../../shared/models/lesson';
import { Subject } from '../../shared/models/subject';
import { InMemoryDataSourceService } from '../../shared/repository/in-memory-data-source.service';
import { DataSourceService } from '../../shared/repository/data-source.service';

import { CreateLessonComponent } from './create-lesson/create-lesson.component';
import { ActiveLessonsComponent } from './active-lessons/active-lessons.component';
import { HintComponent } from './hint/hint.component';

@Component({
  selector: 'app-lessons',
  templateUrl: './lessons.component.html',
  styleUrls: ['./lessons.component.css'],
  standalone: true,
  imports: [
    CreateLessonComponent,
    ActiveLessonsComponent,
    HintComponent,
    MatSnackBarModule
  ],
})
export class LessonsComponent implements OnInit {
  lessons: Lesson[] = [];
  subjectsForHint: Subject[] = [];

  loadLessons = false;
  subjectForHintLoad = false;

  private readonly memoryDataSource = inject(InMemoryDataSourceService);
  private readonly dataSource = inject(DataSourceService);
  private readonly snackBar = inject(MatSnackBar);

  ngOnInit(): void {
    this.dataSource.getSubjectThatNotLearnYesterday().subscribe((value) => {
      this.subjectsForHint = value.map<Subject>((item) => ({
        key: '-1',
        name: item.subjectName,
      }));
      this.subjectForHintLoad = true;
    });

    this.updateActiveLessonsList();
  }

  updateActiveLessonsList(): void {
    this.dataSource.getActiveLessons().subscribe(
      (value: Array<{ lessonID: string; lessonName: string; themeName: string; timeToNowDiff: string }>) => {
        this.lessons = value.map((it) => ({
          id: it.lessonID,
          name: it.lessonName,
          topic: { key: '-1', name: it.themeName },
          timeToNowDifference: Number(it.timeToNowDiff),
          subject: { key: '0', name: it.lessonName }
        }));
        this.loadLessons = true;
      }
    );
  }

  createLesson(event: Lesson): void {
    this.dataSource.startLesson(event.subject, event.topic).subscribe({
      next: (value) => console.log(value),
      error: (error) => console.error(error),
      complete: () => {
        this.snackBar.open('Заняття розпочалося', 'Закрити', { duration: 1000 });
        this.updateActiveLessonsList();
      },
    });
  }

  successfulLesson(lesson: Lesson): void {
    this.dataSource.endLesson(lesson).subscribe({
      next: (value: number) => console.log(value),
      error: (error: unknown) => console.log(error),
      complete: () => {
        this.updateActiveLessonsList();
        this.snackBar.open('Заняття успішно збережене', 'Закрити', { duration: 3000 });
      },
    });
  }

  deleteLesson(lesson: Lesson): void {
    this.dataSource.cancelLesson(lesson).subscribe({
      next: (value: number) => console.log(value),
      error: (error: unknown) => console.error(error),
      complete: () => {
        this.updateActiveLessonsList();
        this.snackBar.open('Заняття успішно видалене', 'Закрити', { duration: 3000 });
      },
    });
  }
}
