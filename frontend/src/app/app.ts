import { Component, DOCUMENT, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly document = inject(DOCUMENT);

  protected skipToMain(event: MouseEvent): void {
    const main = this.document.getElementById('main-content');
    if (!main) return;
    event.preventDefault();
    main.focus();
  }
}
