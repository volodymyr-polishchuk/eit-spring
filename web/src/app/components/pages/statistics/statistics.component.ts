import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

import { DataSourceService } from '../../shared/repository/data-source.service';
import { StatisticsItemComponent } from './statistics-item/statistics-item.component';
import { GraphComponent } from './graph/graph.component';

type StatisticsRow = { formatted_time: string; seconds: number; subject_name: string };

@Component({
  selector: 'app-settings',
  standalone: true,
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.css'],
  imports: [
    MatCardModule,
    MatDividerModule,
    StatisticsItemComponent,
    GraphComponent
  ]
})
export class StatisticsComponent implements OnInit {
  efficiency = 0;
  statistics: StatisticsRow[] = [];

  constructor(private dataSource: DataSourceService) {}

  static timeFormat(time: number): string {
    const secondsNum = time % 60;
    const seconds = secondsNum >= 10 ? String(secondsNum) : '0' + secondsNum;

    const numberOfMinutes = Math.floor(time / 60) % 60;
    const minutes = numberOfMinutes >= 10 ? String(numberOfMinutes) : '0' + numberOfMinutes;

    const hours = Math.floor(time / (60 * 60));
    return hours + ':' + minutes + ':' + seconds;
  }

  ngOnInit(): void {
    this.dataSource.getStatistics().subscribe(value => {
      this.statistics = value;
    });

    this.dataSource.getEfficiency().subscribe(value => {
      this.efficiency = Number(value.efficiency);
    });
  }

  getTimeSumFormatted(): string {
    const totalSeconds = this.statistics.reduce(
      (sum, row) => sum + Number(row.seconds),
      0
    );
    return StatisticsComponent.timeFormat(totalSeconds);
  }
}
