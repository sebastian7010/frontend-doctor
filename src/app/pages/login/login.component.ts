import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Ajusta el puerto si tu back corre en 3000
  private API_URL = 'http://localhost:3000/api/login';

  username = signal('');
  password = signal('');
  loading = signal(false);
  error = signal<string | null>(null);

  onSubmit() {
    if (!this.username() || !this.password()) return;

    this.error.set(null);
    this.loading.set(true);

    this.http.post<{ token: string }>(this.API_URL, {
      username: this.username(),
      password: this.password()
    }).subscribe({
      next: ({ token }) => {
        localStorage.setItem('token', token);
        this.loading.set(false);
        this.router.navigateByUrl('/dashboard-admin');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Credenciales inválidas');
      }
    });
  }
}
