import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { Cart } from '../../../core/models/cart.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit {

  cart: Cart | null = null;
  form = this.fb.group({
    shippingAddress: ['', Validators.required]
  });
  errorMessage = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartService.getCart().subscribe(cart => this.cart = cart);
  }

  get total(): number {
    if (!this.cart) return 0;
    return this.cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }

  placeOrder(): void {
    if (this.form.invalid) return;

    this.loading = true;
    const address = this.form.getRawValue().shippingAddress as string;

    this.orderService.placeOrder(address).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/orders']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message ?? 'Could not place order.';
      }
    });
  }
}
