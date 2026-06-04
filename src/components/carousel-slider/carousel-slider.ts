import { Component, OnDestroy } from '@angular/core';
import { ImagesStore } from '../../models/images-store';

@Component({
  selector: 'app-carousel-slider',
  imports: [],
  templateUrl: './carousel-slider.html',
  styleUrl: './carousel-slider.css',
})
export class CarouselSlider implements OnDestroy {
  images: string[];
  currentIndex = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    const store = new ImagesStore();
    this.images = store.images;
  }

  get currentImage(): string {
    return this.images[this.currentIndex];
  }

  display(): void {
    if (this.intervalId) {
      return;
    }

    this.intervalId = setInterval(() => {
      this.next();
    }, 2000);
  }

  stop(): void {
    if (!this.intervalId) {
      return;
    }

    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  next(): void {
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
  }

  previous(): void {
    this.currentIndex =
      (this.currentIndex - 1 + this.images.length) % this.images.length;
  }

  ngOnDestroy(): void {
    this.stop();
  }
}
