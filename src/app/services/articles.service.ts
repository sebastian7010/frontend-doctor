import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface Article {
  _id: string;
  title: string;
  content?: string;
  category?: string;
  imageUrl?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class ArticlesService {
  // Ruta relativa para usar el proxy (http://localhost:<puerto>/api)
  private readonly articlesUrl = 'http://localhost:3000/api/articles';

  constructor(private http: HttpClient) {}

  getArticles(): Observable<Article[] | any> {
    return this.http.get<Article[] | any>(this.articlesUrl).pipe(
      catchError((err: HttpErrorResponse) => {
        // Propaga el error con más contexto
        const msg = {
          status: err.status,
          statusText: err.statusText,
          url: err.url,
          error: err.error
        };
        console.error('GET /api/articles FAILED ->', msg);
        return throwError(() => err);
      })
    );
  }
}
