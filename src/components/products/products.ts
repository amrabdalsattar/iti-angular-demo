import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Product } from '../../models/product.model';
import { PRODUCTS } from '../../data/products';
import { TruncateWordsPipe } from '../../pipes/truncate.pipe';
import { ImgZoomDirective } from '../../directives/img-zoom.directive';

@Component({
  selector: 'app-products',
  imports: [RouterLink, TruncateWordsPipe, ImgZoomDirective, DecimalPipe],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products {
  products = signal<Product[]>(PRODUCTS);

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
