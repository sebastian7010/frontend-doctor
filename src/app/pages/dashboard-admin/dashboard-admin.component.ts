import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-admin.component.html',
  styleUrls: ['./dashboard-admin.component.scss']
})
export class DashboardAdminComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);

  private API = 'http://localhost:3000/api';

  // Reactive Form
  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    content: ['', [Validators.required, Validators.minLength(10)]],
    category: ['', [Validators.required]],
    imageUrl: [''] // legado opcional
  });

  get f() { return this.form.controls; }

  // UI estado
  categories: string[] = ['Salud', 'Ciencia', 'Tecnología', 'Opinión'];
  categoryChoice = '';
  imagePreviewUrl: string | null = null;
  hasValidImage = false;
  submitting = false;

  // múltiples imágenes desde archivo
  imageFiles: File[] = [];
  imagePreviews: string[] = [];

  // drag & drop
  isDragOver = false;

  ngOnInit(): void {
    // Previsualización para la URL legada
    this.form.get('imageUrl')!.valueChanges.subscribe((url) => {
      this.imagePreviewUrl = url || null;
      this.hasValidImage = false;
      if (!url) return;
      const isHttp = /^https?:\/\//i.test(url);
      if (!isHttp) return;

      const img = new Image();
      img.onload = () => { this.hasValidImage = true; };
      img.onerror = () => { this.hasValidImage = false; };
      img.src = url;
    });
  }

  ngOnDestroy(): void {
    this.revokePreviews();
  }

  // ======= categoría =======
  onCategoryChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.categoryChoice = value;

    if (value === 'custom') {
      this.form.get('category')!.markAsTouched();
    } else {
      this.form.get('category')!.setValue(value);
      this.form.get('category')!.markAsDirty();
      this.form.get('category')!.updateValueAndValidity();
    }
  }

  // ======= manejo de archivos =======
  private addFiles(list: FileList | File[]) {
    const files = Array.from(list).filter(f => f.type?.startsWith('image/'));
    for (const f of files) {
      this.imageFiles.push(f);
      this.imagePreviews.push(URL.createObjectURL(f));
    }
    console.log('[FILES] total:', this.imageFiles.length);
  }

  onFilesSelected(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (input.files?.length) this.addFiles(input.files);
    // limpiar el input para poder volver a elegir el mismo archivo
    input.value = '';
  }

  onDragOver(ev: DragEvent) {
    ev.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(ev: DragEvent) {
    ev.preventDefault();
    this.isDragOver = false;
  }

  onDrop(ev: DragEvent) {
    ev.preventDefault();
    this.isDragOver = false;
    const files = ev.dataTransfer?.files;
    if (!files?.length) return;
    this.addFiles(files);
  }

  removeFile(index: number) {
    if (index < 0 || index >= this.imageFiles.length) return;
    URL.revokeObjectURL(this.imagePreviews[index]);
    this.imageFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  private revokePreviews() {
    this.imagePreviews.forEach(src => URL.revokeObjectURL(src));
    this.imagePreviews = [];
  }

  // ======= acciones =======
  onReset() {
    this.form.reset();
    this.categoryChoice = '';
    this.imagePreviewUrl = null;
    this.hasValidImage = false;
    this.submitting = false;
    this.revokePreviews();
    this.imageFiles = [];
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;

    const { title, content, category, imageUrl } = this.form.getRawValue();

    // Enviamos multipart/form-data
    const fd = new FormData();
    fd.append('title', title!);
    fd.append('content', content!);
    fd.append('category', category!);
    if (imageUrl) fd.append('imageUrl', imageUrl); // compat legado

    // adjunta todas las imágenes
    for (const file of this.imageFiles) {
      fd.append('images', file, file.name); // 'images' debe coincidir con upload.array('images', …) en el back
    }

    const token = localStorage.getItem('token') || '';
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    this.http.post(`${this.API}/articles`, fd, { headers }).subscribe({
      next: (res) => {
        console.log('✅ Artículo creado:', res);
        this.submitting = false;
        this.onReset();
      },
      error: (err) => {
        console.error('❌ Error creando artículo:', err?.status, err?.error || err);
        this.submitting = false;
      }
    });
  }

  onLogout() {
    localStorage.removeItem('token');
    this.router.navigateByUrl('/login');
  }
}
