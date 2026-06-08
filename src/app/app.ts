import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { ThemeToggleDirective } from '../directives/theme-toggle.directive';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, ThemeToggleDirective],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('iti-angular-demo');
}
