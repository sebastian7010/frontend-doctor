import { Routes } from '@angular/router';

// Páginas
import { HomeComponent } from './pages/home/home.component';
import { CategoriasComponent } from './pages/categorias/categorias.component';
import { ArticulosComponent } from './pages/articulos/articulos.component';
import { LoginComponent } from './pages/login/login.component';
import { DashboardAdminComponent } from './pages/dashboard-admin/dashboard-admin.component';

// Guard
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'categorias', component: CategoriasComponent },
  { path: 'articulos', component: ArticulosComponent },
  { path: 'dashboard-admin', component: DashboardAdminComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
