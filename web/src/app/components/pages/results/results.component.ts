import { Component, OnInit } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { DataSourceService } from '../../shared/repository/data-source.service';
import { LessonInHistory } from '../../shared/models/lesson_in_history';
import { Subject } from '../../shared/models/subject';

import { SearchFieldsComponent } from './search-fields/search-fields.component';
import { SearchResultsComponent } from './search-results/search-results.component';

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.css'],
  standalone: true,
  imports: [
    // ✅ Needed for MatSnackBar injection + templates (standalone)
    MatSnackBarModule,

    SearchFieldsComponent,
    SearchResultsComponent,
  ],
})
export class ResultsComponent implements OnInit {
  subjects: Subject[] = [];
  foundedLessonsInHistory: LessonInHistory[] = [];

  constructor(
    private dataSource: DataSourceService,
    private snackBar: MatSnackBar
  ) {}

  static parseDate(value: string): Date {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }

    const t = value.split(/[- :]/).map(Number);
    try {
      return new Date(Date.UTC(t[0], t[1] - 1, t[2], t[3], t[4], t[5]));
    } catch {
      return new Date(Number.NaN);
    }
  }

  ngOnInit(): void {
    // ✅ null-safe localStorage load
    const cached = localStorage.getItem('subjects');
    if (cached) {
      try {
        this.subjects = JSON.parse(cached) as Subject[];
      } catch {
        this.subjects = [];
      }
    }

    // Always ensure "All subjects" exists first
    this.subjects = [
      { key: '0', name: 'Всі предмети' },
      ...this.subjects.filter(s => s?.key !== '0'),
    ];

    this.dataSource.getAllSubject().subscribe((next: Array<{ k: string; name: string }>) => {
      const mapped: Subject[] = next.map(item => ({ key: item.k, name: item.name }));
      this.subjects = [{ key: '0', name: 'Всі предмети' }, ...mapped];
      localStorage.setItem('subjects', JSON.stringify(mapped)); // store without the synthetic "0"
    });
  }

  searchResults(event: { subjectKey: string; group: string; fromDate: string; toDate: string }): void {
    this.dataSource
      .getHistory(event.subjectKey, event.group, event.fromDate, event.toDate)
      .subscribe((value: Array<{ dateStart: string; dateEnd: string; subjectName: string; themeName: string; time: string }>) => {
        if (value.length === 0) {
          this.snackBar.open('За таким запитом нічого не знайдено', 'Close', { duration: 3000 });
        }

        this.foundedLessonsInHistory = value.map(it => ({
          dateStart: ResultsComponent.parseDate(it.dateStart),
          dateEnd: ResultsComponent.parseDate(it.dateEnd),
          subject: { key: '-1', name: it.subjectName },
          topic: { key: '-1', name: it.themeName },
          time: Number(it.time),
        }));
      });
  }
}
