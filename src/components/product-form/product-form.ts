import { Component, OnInit, signal } from '@angular/core';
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
  isEditMode = signal(false);
  productId = signal<number | null>(null);

  productModel = {
    title: '',
    brand: '',
    category: 'beauty',
    price: null as number | null,
    stock: null as number | null,
    description: '',
    thumbnail: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService
  ) {}

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      const product = this.productService.getProductById(id);
      if (product) {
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
      } else {
        this.router.navigate(['/error']);
      }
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

    if (this.isEditMode()) {
      this.productService.updateProduct(this.productId()!, payload);
    } else {
      this.productService.addProduct(payload);
    }

    this.router.navigate(['/']);
  }
}
