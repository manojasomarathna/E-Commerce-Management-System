import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductRequest } from '../models/product.model';

export interface SellerStats {
  totalRevenue: number;
  totalOrders: number;
  totalProductsSold: number;
  monthlyRevenue: { month: string; revenue: number }[];
  topProducts: { name: string; revenue: number }[];
}

@Injectable({ providedIn: 'root' })
export class SellerService {

  private baseUrl = `${environment.apiBaseUrl}/seller`;

  constructor(private http: HttpClient) {}

  getMyProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products`);
  }

  getStats(): Observable<SellerStats> {
    return this.http.get<SellerStats>(`${this.baseUrl}/stats`);
  }

  createProduct(request: ProductRequest): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, request);
  }

  updateProduct(id: number, request: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, request);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/products/${id}`);
  }
}
