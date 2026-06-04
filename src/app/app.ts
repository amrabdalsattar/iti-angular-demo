import { Component, signal } from '@angular/core';
import { CarouselSlider } from '../components/carousel-slider/carousel-slider';


@Component({
  selector: 'app-root',
  imports: [CarouselSlider],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('iti-angular-demo');
}
