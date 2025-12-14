import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { AuthService } from '../../shared/repository/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,

    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule
  ],
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  hide = true;
  private formSubmitAttempt = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      login: ['', Validators.required],
      password: ['', Validators.required],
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

  login(): void {
    this.formSubmitAttempt = true;

    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    const { login, password } = this.form.value;

    this.auth.login(login, password).subscribe({
      next: (token) => {
        this.auth.updateToken(token);
        this.router.navigate(['/student/lessons']).catch(console.log);
      },
      error: (error) => alert(JSON.stringify(error)),
    });
  }
}
