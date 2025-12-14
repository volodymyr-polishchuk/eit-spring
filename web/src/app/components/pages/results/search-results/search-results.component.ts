import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { LessonInHistory } from '../../../shared/models/lesson_in_history';

import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

import { ResultItemComponent } from './result-item/result-item.component';

@Component({
  selector: 'app-search-results',
  templateUrl: './search-results.component.html',
  styleUrls: ['./search-results.component.css'],
  standalone: true,
  imports: [
    MatCardModule,
    MatPaginatorModule,
    MatDividerModule,
    ResultItemComponent,
  ],
})
export class SearchResultsComponent implements OnInit, OnChanges {

  @Input() foundedLessonsInHistory: LessonInHistory[] = [];

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageLessonsInHistory: LessonInHistory[] = [];

  ngOnInit(): void {
    // Hide page size selector (property still exists, but this is the legacy way).
    // If this ever breaks, we can switch to MatPaginatorIntl/custom template.
    this.paginator.hidePageSize = true;

    // initial slice
    this.updateLessonInHistory({ pageIndex: 0, pageSize: this.paginator.pageSize || 5 } as PageEvent);
  }

  // Arrow fn so it can be passed to reduce() safely from the template.
  reduceDate = (result: number, value: LessonInHistory): number => {
    // If your API sometimes gives strings, ensure dateStart/dateEnd are Date objects elsewhere.
    const hasDates = value?.dateEnd instanceof Date && value?.dateStart instanceof Date;

    if (hasDates && value.dateEnd.getTime() && value.dateStart.getTime()) {
      return result + Math.floor((value.dateEnd.getTime() - value.dateStart.getTime()) / 1000);
    }
    return result + (value?.time ?? 0);
  };

  timeFormat(second: number): string {
    const s = Math.max(0, Math.floor(second || 0));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${mm}:${ss >= 10 ? ss : '0' + ss}`;
  }

  updateLessonInHistory(event: PageEvent): void {
    const pageSize = event.pageSize ?? 5;
    const pageIndex = event.pageIndex ?? 0;

    this.pageLessonsInHistory = this.foundedLessonsInHistory.slice(
      pageIndex * pageSize,
      pageIndex * pageSize + pageSize
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.paginator) return;

    // Reset paginator to first page when input data changes
    this.paginator.firstPage();

    // Set the first slice directly (no manual page.emit)
    const pageSize = this.paginator.pageSize || 5;
    this.pageLessonsInHistory = this.foundedLessonsInHistory.slice(0, pageSize);
  }
}
