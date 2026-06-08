import { Directive, HostListener, Inject, Renderer2 } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Directive({
  selector: '[appThemeToggle]',
  standalone: true
})
export class ThemeToggleDirective {
  private isDark = false;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private renderer: Renderer2
  ) {
    // Check if system has dark mode or if it was previously set (optional, keep it simple)
    const docEl = this.document.documentElement;
    this.isDark = docEl.classList.contains('dark') || docEl.getAttribute('data-bs-theme') === 'dark';
  }

  @HostListener('click') onClick() {
    this.isDark = !this.isDark;
    const docEl = this.document.documentElement;
    const body = this.document.body;

    if (this.isDark) {
      this.renderer.addClass(docEl, 'dark');
      this.renderer.setAttribute(docEl, 'data-bs-theme', 'dark');
      this.renderer.addClass(body, 'dark-theme');
    } else {
      this.renderer.removeClass(docEl, 'dark');
      this.renderer.removeAttribute(docEl, 'data-bs-theme');
      this.renderer.removeClass(body, 'dark-theme');
    }
  }
}
