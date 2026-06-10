import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);

  product = signal<Product | undefined>(undefined);
  selectedImage = signal<string>('');
  isZoomed = signal<boolean>(false);
  isLoading = this.productService.isLoading();
  errorMessage = this.productService.getError();

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      this.productService.getProductById(id).subscribe(foundProduct => {
        this.product.set(foundProduct);
        this.selectedImage.set(foundProduct.thumbnail);
      });
    }
  }

  selectImage(imgUrl: string) {
    this.selectedImage.set(imgUrl);
    this.isZoomed.set(false);
  }

  toggleZoom() {
    this.isZoomed.set(!this.isZoomed());
  }
}
