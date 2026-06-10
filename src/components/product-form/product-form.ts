import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);

  isEditMode = signal(false);
  productId = signal<number | null>(null);
  isLoading = this.productService.isLoading();
  isSaving = signal(false);
  errorMessage = this.productService.getError();

  productModel = {
    title: '',
    brand: '',
    category: 'beauty',
    price: null as number | null,
    stock: null as number | null,
    description: '',
    thumbnail: ''
  };

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      this.productService.getProductById(id).subscribe({
        next: product => {
          this.isEditMode.set(true);
          this.productId.set(id);
          this.productModel = {
            title: product.title,
            brand: product.brand || '',
            category: product.category,
            price: product.price,
            stock: product.stock,
            description: product.description,
            thumbnail: product.thumbnail
          };
        },
        error: () => this.router.navigate(['/error'])
      });
    }
  }

  saveProduct(form: NgForm) {
    if (form.invalid) {
      // Mark all controls as touched to trigger error states
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      return;
    }

    const payload = {
      ...this.productModel,
      price: this.productModel.price ?? 0,
      stock: this.productModel.stock ?? 0
    };

    this.isSaving.set(true);
    const request = this.isEditMode()
      ? this.productService.updateProduct(this.productId()!, payload)
      : this.productService.addProduct(payload);

    request.subscribe({
      next: () => this.router.navigate(['/']),
      error: () => this.isSaving.set(false),
      complete: () => this.isSaving.set(false)
    });
  }
}
