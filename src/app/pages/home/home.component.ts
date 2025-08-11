import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ArticlesService, Article } from '../../services/articles.service';
import { NoticeEntryComponent } from '../../components/notice-entry/notice-entry.component';

type ViewerKind = 'text';

// Extiende el tipo del servicio sin romperlo (campos nuevos como opcionales)
type ArticleEx = Article & Partial<{
  imageUrls: string[];
  imageIds: string[];
  createdAt: string | number | Date;
  imageUrl: string;
  category: string;
}>;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, NoticeEntryComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  loading = true;
  error: string | null = null;

  // data
  allArticles: ArticleEx[] = [];
  articles: ArticleEx[] = [];
  categories: string[] = [];

  // UI state
  searchTerm = '';
  selectedCategory: string = 'all';
  categoryOpen = false;

  // modal
  selected: ArticleEx | null = null;
  viewer: ViewerKind = 'text';

  // galería
  currentImg = 0;

  constructor(private articlesSvc: ArticlesService) {}

  ngOnInit(): void {
    this.articlesSvc.getArticles().subscribe({
      next: (res: any) => {
        const arr: ArticleEx[] = Array.isArray(res) ? res : [];

        // orden por fecha (último primero)
        this.allArticles = [...arr].sort((a, b) => {
          const da = new Date(a?.createdAt || 0).getTime();
          const db = new Date(b?.createdAt || 0).getTime();
          return db - da;
        });

        // categorías únicas
        const set = new Set<string>();
        this.allArticles.forEach((a) => {
          if (a?.category) set.add(String(a.category).trim());
        });
        this.categories = Array.from(set).sort((x, y) =>
          x.localeCompare(y, 'es', { sensitivity: 'base' })
        );

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('GET /api/articles ->', {
          status: err?.status,
          statusText: err?.statusText,
          url: err?.url,
          error: err?.error
        });

        if (err?.status === 0) {
          this.error = 'No hay conexión con el backend. Verifica que http://localhost:3000 esté encendido y que el proxy apunte a ese puerto.';
        } else if (err?.status === 200 && typeof err?.error === 'string' && err.error.startsWith('<')) {
          this.error = 'El servidor respondió con HTML en /api/articles. Revisa el proxy y que el backend devuelva JSON en esa ruta.';
        } else if (err?.status === 404) {
          this.error = 'Ruta /api/articles no encontrada (404). Confirma que tu backend la expone en el puerto correcto.';
        } else {
          this.error = 'No se pudieron cargar los artículos.';
        }
        this.loading = false;
      }
    });
  }

  // ---------- Filtros ----------
  onSearchTermChange() {
    this.applyFilters();
  }

  toggleCategories() {
    this.categoryOpen = !this.categoryOpen;
  }

  selectCategory(cat: string) {
    this.selectedCategory = (cat || 'all').toLowerCase();
    this.categoryOpen = false;
    this.applyFilters();
  }

  isActiveCat(cat: string): boolean {
    return this.selectedCategory === (cat || '').toLowerCase();
  }

  private applyFilters() {
    const q = this.searchTerm.trim().toLowerCase();
    const sel = this.selectedCategory.toLowerCase();

    this.articles = this.allArticles.filter((a) => {
      const inTitle = (a.title || '').toLowerCase().includes(q);
      const inContent = (a.content || '').toLowerCase().includes(q);
      const matchSearch = !q || inTitle || inContent;

      const matchCat = sel === 'all' || (a.category || '').toLowerCase() === sel;

      return matchSearch && matchCat;
    });
  }

  // ---------- Helpers UI ----------
  getCardImage(a: ArticleEx): string | null {
    // usa la primera de imageUrls si existe, si no usa imageUrl
    return (a?.imageUrls?.[0] || a?.imageUrl) ?? null;
  }

  openArticle(a: ArticleEx) {
    this.selected = a;
    this.viewer = 'text';
    this.currentImg = 0; // reset galería
  }

  closeModal() {
    this.selected = null;
  }

  // ---------- Galería en modal ----------
  imagesOfSelected(): string[] {
    if (!this.selected) return [];
    if (this.selected.imageUrls?.length) return this.selected.imageUrls;
    return this.selected.imageUrl ? [this.selected.imageUrl] : [];
  }

  nextImg(ev?: Event) {
    ev?.stopPropagation();
    const imgs = this.imagesOfSelected();
    if (!imgs.length) return;
    this.currentImg = (this.currentImg + 1) % imgs.length;
  }

  prevImg(ev?: Event) {
    ev?.stopPropagation();
    const imgs = this.imagesOfSelected();
    if (!imgs.length) return;
    this.currentImg = (this.currentImg - 1 + imgs.length) % imgs.length;
  }

  selectImg(i: number, ev?: Event) {
    ev?.stopPropagation();
    const imgs = this.imagesOfSelected();
    if (!imgs.length) return;
    this.currentImg = Math.max(0, Math.min(i, imgs.length - 1));
  }
}
