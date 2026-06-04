import { Component, computed, signal } from '@angular/core';
import { ImagesStore } from '../../models/images-store';

@Component({
  selector: 'app-carousel-slider',
  imports: [],
  templateUrl: './carousel-slider.html',
  styleUrl: './carousel-slider.css',
})
export class CarouselSlider {
  images: string[];
  currentIndex = signal(0);
  currentImage = computed(() => this.images[this.currentIndex()]);
  private interval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    const store = new ImagesStore();
    this.images = store.images;
    this.display();
  }

  display(): void {
    if (this.interval) {
      return;
    }

    this.interval = setInterval(() => {
      this.next();
    }, 2000);
  }

  stop(): void {
    if (!this.interval) {
      return;
    }

    clearInterval(this.interval);
    this.interval = null;
  }

  next(): void {
    this.currentIndex.update((index) => (index + 1) % this.images.length);
  }

  previous(): void {
    this.currentIndex.update(
      (index) => (index - 1 + this.images.length) % this.images.length,
    );
  }

}
