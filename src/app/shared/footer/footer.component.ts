import { Component } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  readonly year = new Date().getFullYear();

  constructor(private scroller: ViewportScroller) {}

  subir() {
    // Vuelve al principio de la página (primer artículo)
    this.scroller.scrollToPosition([0, 0]);
  }
}
