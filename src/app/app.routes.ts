import { Routes } from '@angular/router';
import { Products } from '../components/products/products';
import { ProductDetails } from '../components/product-details/product-details';
import { ProductFormComponent } from '../components/product-form/product-form';
import { ErrorComponent } from '../components/error/error';

export const routes: Routes = [
  { path: '', component: Products },
  { path: 'product/new', component: ProductFormComponent },
  { path: 'product/:id', component: ProductDetails },
  { path: 'product/:id/edit', component: ProductFormComponent },
  { path: 'error', component: ErrorComponent, data: { hideNavbar: true } },
  { path: '**', redirectTo: 'error' }
];
