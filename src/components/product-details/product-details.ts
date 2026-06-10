import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {
  product = signal<ReturnType<ProductService['getProductById']>>(undefined);
  selectedImage = signal<string>('');
  isZoomed = signal<boolean>(false);

  constructor(private route: ActivatedRoute, private productService: ProductService) { }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      const foundProduct = this.productService.getProductById(id);
      this.product.set(foundProduct);
      if (foundProduct) {
        this.selectedImage.set(foundProduct.thumbnail);
      }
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
