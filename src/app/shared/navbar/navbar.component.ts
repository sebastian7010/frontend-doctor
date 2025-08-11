import { Component, HostListener } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  menuOpen = false
  scrolled = false

  toggleMenu() {
    this.menuOpen = !this.menuOpen
    this.lockBodyScroll(this.menuOpen)
  }

  closeMenu() {
    this.menuOpen = false
    this.lockBodyScroll(false)
  }

  private lockBodyScroll(lock: boolean) {
    // Evita scroll del body cuando el menú móvil está abierto
    if (typeof document === 'undefined') return
    document.documentElement.style.overflow = lock ? 'hidden' : ''
  }

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth >= 992 && this.menuOpen) {
      this.menuOpen = false
      this.lockBodyScroll(false)
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 8
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.menuOpen) {
      this.closeMenu()
    }
  }
}