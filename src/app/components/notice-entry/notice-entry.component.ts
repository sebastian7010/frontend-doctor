import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-notice-entry',
  standalone: true,
  template: '', // no necesitamos HTML; solo disparar el modal al montar
})
export class NoticeEntryComponent implements OnInit {
  private storageKey = 'notice_ack_v1'; // cambia el sufijo si actualizas el texto

  ngOnInit(): void {
    try {
      const seen = localStorage.getItem(this.storageKey);
      if (seen === '1') return; // ya aceptó antes
    } catch { /* ignore storage errors */ }

    this.showNotice();
  }

  private async showNotice() {
    const { isConfirmed, value: dontShow } = await Swal.fire({
      icon: 'info',
      title: 'Aviso importante',
      html: `
        <p style="text-align:left;margin:0;">
          Todo lo que está publicado aquí debe ser tomado con cautela y precaución.
          Consulte a su médico de cabecera, ya que los artículos publicados son escritos
          por un estudiante de medicina con fines de repaso y aprendizaje.
        </p>
      `,
      confirmButtonText: 'Entendido',
      showCloseButton: true,
      allowOutsideClick: false,
      allowEscapeKey: false,
      heightAuto: false,

      // casilla "no volver a mostrar"
      input: 'checkbox',
      inputPlaceholder: 'No volver a mostrar este aviso',
      inputValue: 0,
      preConfirm: () => {
        const el = Swal.getInput() as HTMLInputElement | null;
        return el?.checked ?? false; // devuelve true si marcó la casilla
      },
    });

    if (isConfirmed && dontShow) {
      try { localStorage.setItem(this.storageKey, '1'); } catch {}
    }
  }
}
