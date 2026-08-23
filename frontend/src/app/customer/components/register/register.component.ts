import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styles: [`
    .register-page {
      display: flex;
      min-height: 100vh;
    }

    .register-left {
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

    .register-right {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      padding: 40px 24px;
    }

    .register-card {
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      padding: 40px 36px;
      width: 100%;
      max-width: 420px;
    }

    .register-card h2 { font-size: 26px; font-weight: 800; margin: 0 0 4px; color: #111827; }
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

    .input-group input, .input-group textarea {
      flex: 1;
      border: none;
      background: transparent;
      padding: 12px 12px 12px 0;
      font-size: 14px;
      outline: none;
      margin: 0;
      width: 100%;
    }

    .input-group textarea { resize: none; }

    .role-selector {
      display: flex;
      gap: 10px;
      margin-bottom: 14px;
    }
    .role-selector label {
      flex: 1;
      text-align: center;
      padding: 10px;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      color: #6b7280;
      transition: all 0.2s;
    }
    .role-selector label.active {
      border-color: #f97316;
      color: #f97316;
      background: #fff7ed;
    }

    .register-btn {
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

    .register-btn:hover:not(:disabled) { opacity: 0.9; }
    .register-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .login-link { text-align: center; font-size: 14px; margin-top: 20px; color: #6b7280; }
    .login-link a { color: #f97316; font-weight: 600; }

    @media (max-width: 768px) {
      .register-page { flex-direction: column; }
      .register-left { padding: 40px 24px; }
    }
  `]
})
export class RegisterComponent {

  form = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    phone: [''],
    address: [''],
    role: ['CUSTOMER']
  });

  errorMessage = '';
  loading = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.errorMessage = '';

    this.auth.register(this.form.getRawValue() as any).subscribe({
      next: () => {
        this.loading = false;
        const role = this.form.get('role')?.value;
        this.router.navigate([role === 'SELLER' ? '/seller' : '/products']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message ?? 'Registration failed. Please try again.';
      }
    });
  }
}
