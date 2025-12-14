import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Observable, map, startWith } from 'rxjs';

import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';

import { Subject } from '../../../shared/models/subject';
import { Topic } from '../../../shared/models/topic';
import { Lesson } from '../../../shared/models/lesson';
import { DataSourceService } from '../../../shared/repository/data-source.service';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-create-lesson',
  templateUrl: './create-lesson.component.html',
  styleUrls: ['./create-lesson.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatSelectModule,
    MatSnackBarModule,
    AsyncPipe,
  ],
})
export class CreateLessonComponent implements OnInit {
  private readonly dataSource = inject(DataSourceService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);

  subjects: Subject[] = [];
  topics: Topic[] = [];
  filteredTopics: Observable<Topic[]> = new Observable<Topic[]>();

  lastSubjectKey = '';
  offline = false;

  @Output() onCreateLesson = new EventEmitter<Lesson>();

  // Typed-ish reactive form (good enough drop-in without touching your models)
  formGroup = this.fb.group({
    subject: this.fb.control<string>('', { nonNullable: true }),
    topic: this.fb.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    datetimeStart: this.fb.control<string>(this.nowLocalDatetime(), { nonNullable: true }),
    time: this.fb.control<string | null>(null)
  });

  ngOnInit(): void {
    // Load cached subjects (guard against null)
    const cached = localStorage.getItem('subjects');
    if (cached) {
      try {
        this.subjects = JSON.parse(cached) as Subject[];
      } catch {
        // ignore cache parse errors
      }
    }

    this.dataSource.getAllSubject().subscribe((next: Array<{ k: string; name: string }>) => {
      this.subjects = next.map((item) => ({ key: item.k, name: item.name }));
      localStorage.setItem('subjects', JSON.stringify(this.subjects));

      if (this.subjects.length > 0) {
        const firstKey = this.subjects[0].key;
        this.formGroup.controls.subject.setValue(firstKey);
        this.refreshTopicsList(firstKey);
      }
    });

    // React to subject changes
    this.formGroup.controls.subject.valueChanges.subscribe((subjectKey) => {
      this.refreshTopicsList(subjectKey);
    });

    // Setup filtered topics once; refreshTopicsList updates `topics`
    this.filteredTopics = this.formGroup.controls.topic.valueChanges.pipe(
      startWith(this.formGroup.controls.topic.value),
      map((value) => this.filterTopic(value))
    );
  }

  toggleOffline(): void {
    this.offline = !this.offline;
  }

  startLesson(): void {
    const topicValue = this.formGroup.controls.topic.value.trim();
    if (!topicValue) {
      this.snackBar.open('Тема заняття не може бути пустою', 'Закрити', { duration: 2000 });
      return;
    }

    const subjectKey = this.formGroup.controls.subject.value;
    const subject = this.subjects.find((s) => s.key === subjectKey);

    if (!subject) {
      this.snackBar.open('Оберіть предмет', 'Закрити', { duration: 2000 });
      return;
    }

    const topic: Topic =
      this.topics.find((t) => t.name === topicValue) ?? { key: null as any, name: topicValue };

    this.onCreateLesson.emit({
      name: subject.name,
      timeToNowDifference: Date.now(),
      topic,
      subject
    } as Lesson);
  }

  refreshTopicsList(key: string): void {
    const resolvedKey = key === '-1' ? this.lastSubjectKey : key;
    this.lastSubjectKey = resolvedKey;

    this.dataSource.getTopicsForSubject(resolvedKey).subscribe((value: Array<{ k: string; name: string }>) => {
      this.topics = value.map((it) => ({ key: it.k, name: it.name }));

      // Clear the topic input cleanly (no DOM access)
      this.formGroup.controls.topic.setValue('', { emitEvent: true });
    });
  }

  removeTopic(topic: Topic): void {
    if (!confirm(`Ви точно бажаєте видалити тему [${topic.name}]`)) return;

    this.dataSource.deleteTopic(topic).subscribe({
      next: () => {
        this.refreshTopicsList('-1');
        this.snackBar.open('Тема успішно видалена', 'Закрити', { duration: 2000 });
      },
      error: (error) => {
        this.snackBar.open(error?.error?.message ?? 'Помилка', 'Закрити', { duration: 2000 });
      }
    });
  }

  private filterTopic(value: string): Topic[] {
    const v = (value ?? '').toLowerCase();
    return this.topics.filter((option) => option.name.toLowerCase().includes(v));
  }

  private nowLocalDatetime(): string {
    // datetime-local expects "YYYY-MM-DDTHH:mm"
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
