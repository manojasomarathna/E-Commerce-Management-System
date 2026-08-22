import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cart, CartItemRequest } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {

  private baseUrl = `${environment.apiBaseUrl}/cart`;

  constructor(private http: HttpClient) {}

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.baseUrl);
  }

  addItem(request: CartItemRequest): Observable<Cart> {
    return this.http.post<Cart>(this.baseUrl, request);
  }

  updateItem(cartItemId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(`${this.baseUrl}/${cartItemId}`, null, { params: { quantity } });
  }

  removeItem(cartItemId: number): Observable<Cart> {
    return this.http.delete<Cart>(`${this.baseUrl}/${cartItemId}`);
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(this.baseUrl);
  }
}
