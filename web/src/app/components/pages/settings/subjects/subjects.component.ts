import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { Subject } from '../../../shared/models/subject';
import { DataSourceService } from '../../../shared/repository/data-source.service';

@Component({
  selector: 'app-subjects',
  templateUrl: './subjects.component.html',
  styleUrls: ['./subjects.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,

    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatSnackBarModule,
  ],
})
export class SubjectsComponent implements OnInit {
  form!: FormGroup;
  private formSubmitAttempt = false;

  subjects: Subject[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private dataSource: DataSourceService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.form = this.formBuilder.group({
      subjectName: ['', Validators.required],
    });

    this.dataSource.getAllSubject().subscribe((value) => {
      this.subjects = value.map((item) => ({ key: item.k, name: item.name }));
      this.subjects.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  isFieldInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    if (!ctrl) return false;

    return (
      (ctrl.invalid && ctrl.touched) ||
      (ctrl.untouched && this.formSubmitAttempt)
    );
  }

  createSubject(): void {
    this.formSubmitAttempt = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const subjectName = String(this.form.value.subjectName ?? '').trim();
    if (!subjectName) {
      this.form.get('subjectName')?.setErrors({ required: true });
      return;
    }

    this.dataSource.createSubject({ key: null, name: subjectName }).subscribe((value) => {
      this.snackBar.open('Предмет успішно створено', 'Закрити', { duration: 3000 });
      this.form.reset();
      this.formSubmitAttempt = false;

      this.subjects.push({ key: value.k, name: value.name });
      this.subjects.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  deleteSubject(event: Event, subject: Subject): void {
    event.preventDefault();
    event.stopPropagation();

    const message = `Ви точно бажаєте видалити предмет [${subject.name}]?`;
    if (!confirm(message)) return;

    this.dataSource.deleteSubject(subject).subscribe({
      next: (value) => {
        this.subjects = this.subjects.filter((item) => item !== subject);
        this.snackBar.open(value.message, 'Закрити', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open(
          'Не можливо видалити. За цим предметом уже існують теми або заняття',
          'Закрити',
          { duration: 2000 }
        );
      },
    });
  }
}
