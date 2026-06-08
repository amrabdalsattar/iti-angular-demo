import { Component, signal, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { TruncateWordsPipe } from '../../pipes/truncate.pipe';
import { ImgZoomDirective } from '../../directives/img-zoom.directive';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-products',
  imports: [RouterLink, TruncateWordsPipe, ImgZoomDirective, DecimalPipe],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products {
  // Use inject() so the service is available at field-initializer time
  private productService = inject(ProductService);

  // Products come from the shared service (reactive signal)
  products = this.productService.getProducts();

  selectedProducts = signal<Set<number>>(new Set());
  purchasedProducts = signal<Set<number>>(new Set());
  expandedDescriptions = signal<Set<number>>(new Set());

  totalPrice = computed(() => {
    return this.products().reduce((total, product) => {
      if (this.purchasedProducts().has(product.id)) {
        return total + product.price;
      }
      return total;
    }, 0);
  });

  constructor() {}

  toggleSelection(productId: number, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const newSet = new Set(this.selectedProducts());
    if (checked) {
      newSet.add(productId);
    } else {
      newSet.delete(productId);
    }
    this.selectedProducts.set(newSet);
  }

  buyProduct(productId: number) {
    const product = this.products().find(p => p.id === productId);
    if (!product || product.stock === 0) return;

    const newSet = new Set(this.purchasedProducts());
    if (!newSet.has(productId)) {
      newSet.add(productId);
      this.purchasedProducts.set(newSet);
    }
  }

  deleteProduct(productId: number) {
    // Also clean up selection/purchased state
    const selSet = new Set(this.selectedProducts());
    selSet.delete(productId);
    this.selectedProducts.set(selSet);

    const purSet = new Set(this.purchasedProducts());
    purSet.delete(productId);
    this.purchasedProducts.set(purSet);

    this.productService.deleteProduct(productId);
  }

  isPurchased(productId: number): boolean {
    return this.purchasedProducts().has(productId);
  }

  isSelected(productId: number): boolean {
    return this.selectedProducts().has(productId);
  }

  toggleDescription(productId: number) {
    const newSet = new Set(this.expandedDescriptions());
    if (newSet.has(productId)) {
      newSet.delete(productId);
    } else {
      newSet.add(productId);
    }
    this.expandedDescriptions.set(newSet);
  }

  isDescriptionExpanded(productId: number): boolean {
    return this.expandedDescriptions().has(productId);
  }
}
