import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { Cart } from '../../../core/models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html'
})
export class CartComponent implements OnInit {

  cart: Cart | null = null;

  constructor(private cartService: CartService, private router: Router) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartService.getCart().subscribe(cart => this.cart = cart);
  }

  get total(): number {
    if (!this.cart) return 0;
    return this.cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }

  increment(itemId: number, currentQty: number): void {
    this.cartService.updateItem(itemId, currentQty + 1).subscribe(() => this.loadCart());
  }

  decrement(itemId: number, currentQty: number): void {
    this.cartService.updateItem(itemId, currentQty - 1).subscribe(() => this.loadCart());
  }

  remove(itemId: number): void {
    this.cartService.removeItem(itemId).subscribe(() => this.loadCart());
  }

  goToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
