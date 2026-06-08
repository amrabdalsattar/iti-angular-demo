import { Routes } from '@angular/router';
import { Products } from '../components/products/products';
import { ProductDetails } from '../components/product-details/product-details';

export const routes: Routes = [
  { path: '', component: Products },
  { path: 'product/:id', component: ProductDetails },
  { path: '**', redirectTo: '' }
];
