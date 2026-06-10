import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly apiUrl = 'http://localhost:3001/products';

  private productsSignal = signal<Product[]>([]);
  private loadingSignal = signal(false);
  private errorSignal = signal('');

  constructor(private http: HttpClient) {}

  getProducts() {
    return this.productsSignal.asReadonly();
  }

  isLoading() {
    return this.loadingSignal.asReadonly();
  }

  getError() {
    return this.errorSignal.asReadonly();
  }

  loadProducts(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set('');

    this.http.get<Product[]>(this.apiUrl).pipe(
      finalize(() => this.loadingSignal.set(false)),
      catchError(error => this.handleError(error, 'Unable to load products. Make sure JSON Server is running.'))
    ).subscribe(products => this.productsSignal.set(products));
  }

  getProductById(id: number): Observable<Product> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');

    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      tap(product => {
        this.productsSignal.update(products => {
          const exists = products.some(item => item.id === product.id);
          return exists
            ? products.map(item => item.id === product.id ? product : item)
            : [product, ...products];
        });
      }),
      finalize(() => this.loadingSignal.set(false)),
      catchError(error => this.handleError(error, 'Unable to load this product.'))
    );
  }

  addProduct(productData: Partial<Product>): Observable<Product> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');
    const currentProducts = this.productsSignal();
    const newId = currentProducts.length > 0 ? Math.max(...currentProducts.map(p => p.id)) + 1 : 1;
    
    const newProduct: Product = {
      id: newId,
      title: productData.title || '',
      description: productData.description || '',
      category: productData.category || '',
      price: Number(productData.price) || 0,
      discountPercentage: Number(productData.discountPercentage) || 0,
      rating: Number(productData.rating) || 5,
      stock: Number(productData.stock) || 0,
      tags: productData.tags || [productData.category || 'general'],
      brand: productData.brand || '',
      sku: productData.sku || `SKU-${newId}`,
      weight: productData.weight || 1,
      dimensions: productData.dimensions || { width: 10, height: 10, depth: 10 },
      warrantyInformation: productData.warrantyInformation || '1 year warranty',
      shippingInformation: productData.shippingInformation || 'Ships in 3-5 business days',
      availabilityStatus: productData.stock && productData.stock > 0 ? 'In Stock' : 'Out Of Stock',
      reviews: [],
      returnPolicy: productData.returnPolicy || '30 days return policy',
      minimumOrderQuantity: productData.minimumOrderQuantity || 1,
      meta: productData.meta || {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        barcode: String(Math.floor(1000000000000 + Math.random() * 9000000000000)),
        qrCode: 'https://cdn.dummyjson.com/public/qr-code.png'
      },
      images: productData.images || [productData.thumbnail || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400'],
      thumbnail: productData.thumbnail || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400'
    };

    return this.http.post<Product>(this.apiUrl, newProduct).pipe(
      tap(product => this.productsSignal.set([product, ...currentProducts])),
      finalize(() => this.loadingSignal.set(false)),
      catchError(error => this.handleError(error, 'Unable to add product.'))
    );
  }

  updateProduct(id: number, updatedData: Partial<Product>): Observable<Product> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');
    const currentProduct = this.productsSignal().find(product => product.id === id);
    const payload = {
      ...currentProduct,
      ...updatedData,
      price: updatedData.price !== undefined ? Number(updatedData.price) : currentProduct?.price,
      stock: updatedData.stock !== undefined ? Number(updatedData.stock) : currentProduct?.stock,
      availabilityStatus: Number(updatedData.stock ?? currentProduct?.stock ?? 0) > 0 ? 'In Stock' : 'Out Of Stock',
      images: updatedData.thumbnail ? [updatedData.thumbnail] : currentProduct?.images,
      meta: {
        ...currentProduct?.meta,
        updatedAt: new Date().toISOString()
      }
    };

    return this.http.put<Product>(`${this.apiUrl}/${id}`, payload).pipe(
      tap(product => {
        this.productsSignal.update(products =>
          products.map(item => item.id === id ? product : item)
        );
      }),
      finalize(() => this.loadingSignal.set(false)),
      catchError(error => this.handleError(error, 'Unable to update product.'))
    );
  }

  deleteProduct(id: number): Observable<void> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');

    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.productsSignal.update(products => products.filter(p => p.id !== id))),
      finalize(() => this.loadingSignal.set(false)),
      catchError(error => this.handleError(error, 'Unable to delete product.'))
    );
  }

  private handleError(error: unknown, fallbackMessage: string): Observable<never> {
    console.error(error);
    this.errorSignal.set(fallbackMessage);
    return throwError(() => new Error(fallbackMessage));
  }
}
