import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { PRODUCTS } from '../data/products';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsSignal = signal<Product[]>(PRODUCTS);

  getProducts() {
    return this.productsSignal;
  }

  getProductById(id: number): Product | undefined {
    return this.productsSignal().find(p => p.id === id);
  }

  addProduct(productData: Partial<Product>): void {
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

    this.productsSignal.set([newProduct, ...currentProducts]);
  }

  updateProduct(id: number, updatedData: Partial<Product>): void {
    this.productsSignal.update(products => 
      products.map(p => {
        if (p.id === id) {
          const merged = {
            ...p,
            ...updatedData,
            price: updatedData.price !== undefined ? Number(updatedData.price) : p.price,
            stock: updatedData.stock !== undefined ? Number(updatedData.stock) : p.stock,
            meta: {
              ...p.meta,
              updatedAt: new Date().toISOString()
            }
          };
          merged.availabilityStatus = merged.stock > 0 ? 'In Stock' : 'Out Of Stock';
          if (updatedData.thumbnail && (!updatedData.images || updatedData.images.length === 0 || updatedData.images[0] === p.thumbnail)) {
            merged.images = [updatedData.thumbnail];
          }
          return merged;
        }
        return p;
      })
    );
  }

  deleteProduct(id: number): void {
    this.productsSignal.update(products => products.filter(p => p.id !== id));
  }
}
