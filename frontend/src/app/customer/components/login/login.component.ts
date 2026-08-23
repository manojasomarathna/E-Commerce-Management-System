import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styles: [`
    .login-page {
      display: flex;
      min-height: 100vh;
    }

    .login-left {
      flex: 1;
      background: linear-gradient(135deg, #0f172a, #1e3a5f);
      color: #fff;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 60px 48px;
    }

    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .brand-icon { font-size: 40px; }
    .brand h1 { font-size: 32px; margin: 0; font-weight: 800; letter-spacing: -0.5px; }
    .brand-tagline { font-size: 16px; opacity: 0.85; margin-bottom: 32px; line-height: 1.6; }

    .perks { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
    .perks li { font-size: 15px; opacity: 0.9; }

    .login-right {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      padding: 40px 24px;
    }

    .login-card {
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      padding: 40px 36px;
      width: 100%;
      max-width: 420px;
    }

    .login-card h2 { font-size: 26px; font-weight: 800; margin: 0 0 4px; color: #111827; }
    .sub { color: #6b7280; font-size: 14px; margin: 0 0 28px; }

    .input-group {
      display: flex;
      align-items: center;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      margin-bottom: 14px;
      background: #f9fafb;
      transition: border-color 0.2s;
      overflow: hidden;
    }

    .input-group:focus-within { border-color: #f97316; background: #fff; }

    .input-icon { padding: 0 12px; font-size: 16px; }

    .input-group input {
      flex: 1;
      border: none;
      background: transparent;
      padding: 12px 12px 12px 0;
      font-size: 14px;
      outline: none;
      margin: 0;
      width: 100%;
    }

    .login-btn {
      width: 100%;
      padding: 13px;
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      margin-top: 6px;
      transition: opacity 0.2s;
    }

    .login-btn:hover:not(:disabled) { opacity: 0.9; }
    .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .register-link { text-align: center; font-size: 14px; margin-top: 20px; color: #6b7280; }
    .register-link a { color: #f97316; font-weight: 600; }

    @media (max-width: 768px) {
      .login-page { flex-direction: column; }
      .login-left { padding: 40px 24px; }
    }
  `]
})
export class LoginComponent {

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  errorMessage = '';
  loading = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.errorMessage = '';

    this.auth.login(this.form.getRawValue() as any).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate([res.role === 'ADMIN' ? '/admin' : '/products']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message ?? 'Login failed. Please try again.';
      }
    });
  }
}
