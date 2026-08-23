import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styles: [`
    .detail-page { max-width: 1000px; margin: 0 auto; padding: 20px; }

    .breadcrumb { font-size: 13px; color: #6b7280; margin-bottom: 16px; }
    .breadcrumb a { color: #f97316; cursor: pointer; }

    .detail-card {
      display: flex;
      gap: 32px;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 16px rgba(0,0,0,0.08);
      padding: 28px;
    }

    .detail-img-wrap {
      flex-shrink: 0;
      width: 340px;
      height: 340px;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #e5e7eb;
    }
    .detail-img-wrap img { width: 100%; height: 100%; object-fit: cover; }

    .detail-info { flex: 1; }

    .category-tag { font-size: 11px; font-weight: 700; color: #f97316; text-transform: uppercase; letter-spacing: 0.5px; }

    .detail-info h1 { font-size: 22px; font-weight: 800; color: #0f172a; margin: 8px 0 10px; }

    .rating { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
    .stars { color: #f59e0b; font-size: 16px; }
    .rating-count { font-size: 13px; color: #6b7280; }

    .price-box { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
    .price { font-size: 28px; font-weight: 800; color: #f97316; }
    .discount-badge { background: #fef3c7; color: #d97706; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 4px; }

    .divider { height: 1px; background: #e5e7eb; margin: 14px 0; }

    .description { font-size: 14px; color: #374151; line-height: 1.7; margin-bottom: 14px; }

    .stock-info { margin-bottom: 18px; font-size: 14px; }
    .in-stock { color: #16a34a; font-weight: 600; }
    .out-stock { color: #dc2626; font-weight: 600; }

    .qty-row { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
    .qty-row label { font-size: 14px; font-weight: 600; color: #374151; }

    .qty-control { display: flex; align-items: center; border: 1.5px solid #e5e7eb; border-radius: 6px; overflow: hidden; }
    .qty-control button { background: #f9fafb; border: none; padding: 8px 14px; font-size: 18px; cursor: pointer; font-weight: 700; }
    .qty-control button:hover { background: #f97316; color: #fff; }
    .qty-control span { padding: 8px 18px; font-size: 15px; font-weight: 700; border-left: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb; }

    .action-btns { display: flex; gap: 12px; margin-bottom: 16px; }

    .add-cart-btn {
      flex: 1;
      padding: 13px;
      background: #fff;
      border: 2px solid #f97316;
      color: #f97316;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
    }
    .add-cart-btn:hover:not(:disabled) { background: #fff7ed; }

    .buy-btn {
      flex: 1;
      padding: 13px;
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    .buy-btn:hover:not(:disabled) { opacity: 0.9; }
    .add-cart-btn:disabled, .buy-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .toast { background: #0f172a; color: #fff; padding: 10px 16px; border-radius: 8px; font-size: 14px; display: inline-block; }

    .loading { text-align: center; padding: 60px; color: #6b7280; }

    @media (max-width: 700px) {
      .detail-card { flex-direction: column; }
      .detail-img-wrap { width: 100%; height: 260px; }
    }
  `]
})
export class ProductDetailComponent implements OnInit {

  product: Product | null = null;
  quantity = 1;
  message = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getById(id).subscribe(product => this.product = product);
  }

  addToCart(): void {
    if (!this.product) return;

    this.cartService.addItem({ productId: this.product.id, quantity: this.quantity }).subscribe({
      next: () => this.message = 'Added to cart successfully!',
      error: (err) => this.message = err?.error?.message ?? 'Could not add to cart'
    });
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
