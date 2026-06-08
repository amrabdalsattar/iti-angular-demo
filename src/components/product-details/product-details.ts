import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';
import { PRODUCTS } from '../../data/products';
import { ImgZoomDirective } from '../../directives/img-zoom.directive';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, ImgZoomDirective],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {
  product = signal<Product | undefined>(undefined);
  selectedImage = signal<string>('');
  isZoomed = signal<boolean>(false);

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      const foundProduct = PRODUCTS.find(p => p.id === id);
      this.product.set(foundProduct);
      if (foundProduct) {
        this.selectedImage.set(foundProduct.thumbnail);
      }
    }
  }

  selectImage(imgUrl: string) {
    this.selectedImage.set(imgUrl);
    this.isZoomed.set(false); // Reset zoom when switching images
  }

  toggleZoom() {
    this.isZoomed.set(!this.isZoomed());
  }
}
