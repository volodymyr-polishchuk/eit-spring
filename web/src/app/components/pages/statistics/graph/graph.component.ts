import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';

import { DataSourceService } from '../../../shared/repository/data-source.service';

type DayStat = { date: Date; value: number };

@Component({
  selector: 'app-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.css'],
  standalone: true,
  imports: [MatCardModule],
})
export class GraphComponent implements OnInit, AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);

  constructor(private dataSource: DataSourceService) {}

  @ViewChild('graphCanvas', { static: false })
  private graphCanvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('canvasWrapper', { static: false })
  private canvasWrapperRef!: ElementRef<HTMLDivElement>;

  private ctx: CanvasRenderingContext2D | null = null;
  private resizeObserver?: ResizeObserver;

  private readonly canvasHeight = 200; // logical px
  private data: DayStat[] = [];
  private viewReady = false;

  // ---------- helpers ----------
  private static getValueOrNull<T>(index: number, array: T[]): T | null {
    return index < array.length ? array[index] : null;
  }

  private static timeFormat(second: number): string {
    return Math.floor(second / 60).toString();
  }

  private static toTwoDigit(value: number): string {
    return value >= 10 ? value.toString() : '0' + value;
  }

  private static getDayAndMonth(date: Date): string {
    return `${GraphComponent.toTwoDigit(date.getDate())}/${GraphComponent.toTwoDigit(
      date.getMonth() + 1
    )}`;
  }

  private static drawText(line: string, x: number, y: number, ctx: CanvasRenderingContext2D) {
    // We draw in a y-up coordinate system; flip only for text drawing.
    ctx.save();
    ctx.scale(1, -1);
    ctx.fillText(line, x, -y);
    ctx.restore();
  }

  private static drawBigText(line: string, x: number, y: number, ctx: CanvasRenderingContext2D) {
    const oldFillStyle = ctx.fillStyle;
    ctx.fillStyle = 'rgb(0, 0, 0)';
    GraphComponent.drawText(line, x, y, ctx);
    ctx.fillStyle = oldFillStyle;
  }

  private static addMissedData(inData: DayStat[]): DayStat[] {
    if (inData.length === 0) return [];
    const data = inData.slice();

    const maxDate = data.reduce<Date>((prev, cur) => (prev > cur.date ? prev : cur.date), new Date(data[0].date));
    const minDate = data.reduce<Date>((prev, cur) => (prev < cur.date ? prev : cur.date), new Date(data[0].date));

    for (const i = new Date(minDate); i < maxDate; i.setDate(i.getDate() + 1)) {
      const found = data.some(v =>
        v.date.getDate() === i.getDate() &&
        v.date.getMonth() === i.getMonth() &&
        v.date.getFullYear() === i.getFullYear()
      );
      if (!found) data.push({ date: new Date(i), value: 0 });
    }

    data.sort((a, b) => (a.date === b.date ? 0 : a.date > b.date ? 1 : -1));
    return data;
  }

  // ---------- lifecycle ----------
  ngOnInit(): void {
    this.dataSource
      .getStatisticsForDays()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => {
        this.data = GraphComponent.addMissedData(
          value.map((item: any) => ({ date: new Date(item.date), value: item.day_result }))
        );
        this.render(); // safe: render() checks view readiness
      });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;

    const canvas = this.graphCanvasRef?.nativeElement;
    this.ctx = canvas?.getContext('2d') ?? null;

    // Observe wrapper size changes (better than window resize)
    const wrapper = this.canvasWrapperRef?.nativeElement;
    if (wrapper && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.render());
      this.resizeObserver.observe(wrapper);

      // auto-cleanup
      this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
    }

    this.render();
  }

  // ---------- rendering ----------
  private render(): void {
    if (!this.viewReady || !this.ctx) return;

    const wrapper = this.canvasWrapperRef.nativeElement;
    const canvas = this.graphCanvasRef.nativeElement;
    const ctx = this.ctx;

    const width = Math.max(0, wrapper.clientWidth);
    const height = this.canvasHeight;

    if (width === 0) return; // hidden / not laid out yet

    // High-DPI safe sizing
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    // CSS size controlled in CSS (100% x 200px)
    // Set a clean transform every time (prevents cumulative scaling bugs):
    // - logical coords: x right, y up, origin bottom-left
    ctx.setTransform(dpr, 0, 0, -dpr, 0, height);

    // Clear in logical coordinates
    ctx.clearRect(0, 0, width, height);

    this.updateCanvas(ctx, width, height);
  }

  private updateCanvas(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
    // background/grid style (your original)
    ctx.fillStyle = 'rgb(255, 255, 255)';
    ctx.strokeStyle = 'rgb(255, 255, 255)';

    const highestValue = Math.floor(
      1.2 *
      this.data.reduce<number>((prev, cur) => Math.max(prev, Number(cur.value) || 0), 0)
    ) || 1;

    const fr = this.data.length > 0 ? Math.floor(canvasWidth / this.data.length) : canvasWidth;

    // horizontal grid
    ctx.beginPath();
    const yfr = 5;
    for (let i = 1; i < yfr; i++) {
      ctx.moveTo(0, canvasHeight * (i / yfr));
      ctx.lineTo(canvasWidth, canvasHeight * (i / yfr));
    }
    ctx.stroke();

    // vertical dashed lines + rotated date labels
    ctx.beginPath();
    ctx.setLineDash([5, 15]);

    this.data.forEach((value, index) => {
      ctx.moveTo(index * fr, 0);
      ctx.lineTo(index * fr, canvasHeight);

      const xTranslate = index * fr + 4;
      const angle = 45 * Math.PI / 180;

      ctx.save();
      ctx.translate(xTranslate, 0);
      ctx.rotate(angle);
      GraphComponent.drawText(GraphComponent.getDayAndMonth(value.date), 0, 0, ctx);
      ctx.restore();
    });
    ctx.stroke();

    // line chart
    ctx.beginPath();
    ctx.setLineDash([]);
    ctx.lineWidth = 3;

    const oldFont = ctx.font;
    ctx.font = '12px Arial';

    this.data.forEach((value, index) => {
      const rValue = Number(value.value) / highestValue;
      ctx.lineTo(index * fr, canvasHeight * rValue);
    });
    ctx.stroke();

    // value labels
    for (let i = 0; i < this.data.length; i++) {
      const current = this.data[i];
      const currentValue = Number(current.value) || 0;
      if (currentValue === 0) continue;

      const rValue = currentValue / highestValue;
      const xp = i * fr;
      const yp = canvasHeight * rValue;

      const timeLine = GraphComponent.timeFormat(currentValue);
      const next = GraphComponent.getValueOrNull(i + 1, this.data);

      const boxW = ctx.measureText(timeLine).width + 8;
      const boxH = 16;

      if (next && Number(next.value) > currentValue) {
        ctx.fillRect(xp, yp - boxH, boxW, boxH);
        GraphComponent.drawBigText(timeLine, xp + 4, yp - 12, ctx);
      } else {
        ctx.fillRect(xp, yp, boxW, boxH);
        GraphComponent.drawBigText(timeLine, xp + 4, yp + 4, ctx);
      }
    }

    ctx.lineWidth = 1;
    ctx.font = oldFont;
  }
}
