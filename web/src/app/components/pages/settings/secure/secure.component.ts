import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { DataSourceService } from '../../../shared/repository/data-source.service';

@Component({
  selector: 'app-secure',
  templateUrl: './secure.component.html',
  styleUrls: ['./secure.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,

    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule
  ]
})
export class SecureComponent implements OnInit {
  form!: FormGroup;
  formSubmitAttempt = false;

  constructor(
    private formBuilder: FormBuilder,
    private snackBar: MatSnackBar,
    private dataSource: DataSourceService
  ) {}

  ngOnInit(): void {
    this.form = this.formBuilder.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    if (!control) return false;

    return (
      (control.invalid && control.touched) ||
      (control.untouched && this.formSubmitAttempt)
    );
  }

  changePassword(): void {
    this.formSubmitAttempt = true;

    const { oldPassword, newPassword, confirmPassword } = this.form.value;

    if (newPassword !== confirmPassword) {
      this.snackBar.open('Паролі не співпадають', 'Закрити', { duration: 3000 });
      return;
    }

    this.dataSource.changePassword(oldPassword, newPassword).subscribe({
      next: (value) => {
        this.snackBar.open(value.message, 'Закрити', { duration: 3000 });
        this.formSubmitAttempt = false;
        this.form.reset();
      },
      error: () => {
        this.snackBar.open('Пароль уведено не вірно', 'Закрити', { duration: 3000 });
        this.form.reset();
      }
    });
  }
}
