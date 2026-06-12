import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('../components/login/login').then(m => m.LoginComponent) },
  { path: 'signup', loadComponent: () => import('../components/signup/signup').then(m => m.SignupComponent) },
  { 
    path: '',
    canActivateChild: [authGuard],
    children: [
      { path: '', loadComponent: () => import('../components/products/products').then(m => m.Products) },
      { path: 'product/new', loadComponent: () => import('../components/product-form/product-form').then(m => m.ProductFormComponent) },
      { path: 'product/:id', loadComponent: () => import('../components/product-details/product-details').then(m => m.ProductDetails) },
      { path: 'product/:id/edit', loadComponent: () => import('../components/product-form/product-form').then(m => m.ProductFormComponent) },
    ]
  },
  { path: 'error', loadComponent: () => import('../components/error/error').then(m => m.ErrorComponent), data: { hideNavbar: true } },
  { path: '**', redirectTo: 'error' }
];
