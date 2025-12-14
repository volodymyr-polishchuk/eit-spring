import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { DataSourceService } from '../../shared/repository/data-source.service';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.css'],
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    ReactiveFormsModule
  ]
})
export class SignUpComponent implements OnInit {
  form!: FormGroup;
  hide = true;
  private formSubmitAttempt = false;

  constructor(
    private fb: FormBuilder,
    private dataSource: DataSourceService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      login: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      email: ['', [Validators.required, Validators.email]]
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

  signUp(): void {
    this.formSubmitAttempt = true;

    if (!this.form.valid) return;

    const { name, email, login, password } = this.form.value;

    this.dataSource.signUp(name, email, login, password).subscribe({
      next: () => {
        this.snackBar.open('Реєстрація успішна', 'Закрити', { duration: 3000 });
        this.router.navigate(['/login']).catch(console.log);
      },
      error: () => {
        this.snackBar.open('Помилка реєстрації', 'Закрити', { duration: 4000 });
      }
    });
  }
}
