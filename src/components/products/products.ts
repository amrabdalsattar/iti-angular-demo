import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TruncateWordsPipe } from '../../pipes/truncate.pipe';
import { ImgZoomDirective } from '../../directives/img-zoom.directive';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-products',
  imports: [RouterLink, TruncateWordsPipe, ImgZoomDirective, DecimalPipe, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {
  productService = inject(ProductService);

  products = this.productService.getProducts();
  isLoading = this.productService.isLoading();
  errorMessage = this.productService.getError();

  // ── Filter / Sort state ──────────────────────────────────────────────────
  searchQuery = signal('');
  selectedCategory = signal('');
  stockFilter = signal<'all' | 'instock' | 'outofstock'>('all');
  sortBy = signal<'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc'>('default');

  // Unique categories derived from the full product list
  categories = computed(() =>
    [...new Set(this.products().map(p => p.category))].sort()
  );

  // The list shown in the template — fully reactive
  filteredProducts = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();
    const stock = this.stockFilter();
    const sort = this.sortBy();

    let result = this.products().filter(p => {
      const matchesSearch = !q
        || p.title.toLowerCase().includes(q)
        || (p.brand ?? '').toLowerCase().includes(q)
        || p.description.toLowerCase().includes(q)
        || p.category.toLowerCase().includes(q);

      const matchesCat = !cat || p.category === cat;

      let matchesStock = true;
      if (stock === 'instock') {
        matchesStock = p.stock > 0;
      } else if (stock === 'outofstock') {
        matchesStock = p.stock === 0;
      }

      return matchesSearch && matchesCat && matchesStock;
    });

    // Sorting
    result = [...result];
    switch (sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'name-asc': result.sort((a, b) => a.title.localeCompare(b.title)); break;
      case 'name-desc': result.sort((a, b) => b.title.localeCompare(a.title)); break;
    }

    return result;
  });

  // ── Cart / Selection state ───────────────────────────────────────────────
  selectedProducts = signal<Set<number>>(new Set());
  purchasedProducts = signal<Set<number>>(new Set());
  expandedDescriptions = signal<Set<number>>(new Set());

  totalPrice = computed(() =>
    this.products().reduce((total, product) =>
      this.purchasedProducts().has(product.id) ? total + product.price : total, 0)
  );

  constructor() { }

  ngOnInit(): void {
    this.productService.loadProducts();
  }

  // ── Filter helpers ───────────────────────────────────────────────────────
  clearFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.stockFilter.set('all');
    this.sortBy.set('default');
  }

  get hasActiveFilters(): boolean {
    return this.searchQuery() !== ''
      || this.selectedCategory() !== ''
      || this.stockFilter() !== 'all'
      || this.sortBy() !== 'default';
  }

  // ── Product actions ──────────────────────────────────────────────────────
  toggleSelection(productId: number, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const newSet = new Set(this.selectedProducts());
    checked ? newSet.add(productId) : newSet.delete(productId);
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
    const selSet = new Set(this.selectedProducts());
    selSet.delete(productId);
    this.selectedProducts.set(selSet);
    const purSet = new Set(this.purchasedProducts());
    purSet.delete(productId);
    this.purchasedProducts.set(purSet);
    this.productService.deleteProduct(productId).subscribe();
  }

  isPurchased(productId: number): boolean {
    return this.purchasedProducts().has(productId);
  }

  isSelected(productId: number): boolean {
    return this.selectedProducts().has(productId);
  }

  toggleDescription(productId: number) {
    const newSet = new Set(this.expandedDescriptions());
    newSet.has(productId) ? newSet.delete(productId) : newSet.add(productId);
    this.expandedDescriptions.set(newSet);
  }

  isDescriptionExpanded(productId: number): boolean {
    return this.expandedDescriptions().has(productId);
  }
}
