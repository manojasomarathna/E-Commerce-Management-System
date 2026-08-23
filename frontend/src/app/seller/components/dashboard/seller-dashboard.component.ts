import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SellerService } from '../../../core/services/seller.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <div class="welcome">
        <h2>👋 Welcome, {{ auth.currentUser()?.fullName }}</h2>
        <p>Manage your products and track your sales from here.</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-icon">📦</span>
          <div>
            <p class="stat-label">Total Products</p>
            <p class="stat-value">{{ products.length }}</p>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">✅</span>
          <div>
            <p class="stat-label">In Stock</p>
            <p class="stat-value">{{ inStock }}</p>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">⚠️</span>
          <div>
            <p class="stat-label">Low Stock</p>
            <p class="stat-value">{{ lowStock }}</p>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">❌</span>
          <div>
            <p class="stat-label">Out of Stock</p>
            <p class="stat-value">{{ outOfStock }}</p>
          </div>
        </div>
        <div class="stat-card revenue">
          <span class="stat-icon">💰</span>
          <div>
            <p class="stat-label">Total Revenue</p>
            <p class="stat-value">Rs. {{ totalRevenue | number:'1.0-0' }}</p>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">🛒</span>
          <div>
            <p class="stat-label">Total Orders</p>
            <p class="stat-value">{{ totalOrders }}</p>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <a routerLink="/seller/products" class="action-btn primary">📦 Manage Products</a>
        <a routerLink="/seller/products/new" class="action-btn secondary">➕ Add New Product</a>
        <a routerLink="/seller/analytics" class="action-btn analytics">📊 View Analytics</a>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1000px; margin: 0 auto; padding: 28px 20px; }

    .welcome { margin-bottom: 28px; }
    .welcome h2 { font-size: 26px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
    .welcome p { color: #6b7280; font-size: 14px; margin: 0; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-bottom: 28px; }

    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07);
    }
    .stat-card.revenue { border: 2px solid #f97316; }
    .stat-icon { font-size: 32px; }
    .stat-label { font-size: 12px; color: #6b7280; margin: 0 0 4px; }
    .stat-value { font-size: 22px; font-weight: 800; color: #0f172a; margin: 0; }

    .quick-actions { display: flex; gap: 12px; flex-wrap: wrap; }

    .action-btn {
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
    }
    .action-btn.primary { background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; }
    .action-btn.secondary { background: #fff; border: 2px solid #f97316; color: #f97316; }
    .action-btn.analytics { background: #0f172a; color: #f97316; border: 2px solid #0f172a; }
  `]
})
export class SellerDashboardComponent implements OnInit {
  products: Product[] = [];
  totalRevenue = 0;
  totalOrders = 0;

  get inStock() { return this.products.filter(p => p.stockQuantity > 5).length; }
  get lowStock() { return this.products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= 5).length; }
  get outOfStock() { return this.products.filter(p => p.stockQuantity === 0).length; }

  constructor(private sellerService: SellerService, public auth: AuthService) {}

  ngOnInit(): void {
    this.sellerService.getMyProducts().subscribe(p => this.products = p);
    this.sellerService.getStats().subscribe(s => {
      this.totalRevenue = s.totalRevenue;
      this.totalOrders = s.totalOrders;
    });
  }
}
