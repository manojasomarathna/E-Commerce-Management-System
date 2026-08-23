import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-list.component.html',
  styles: [`
    .products-page { max-width: 1200px; margin: 0 auto; padding: 24px 20px; }

    .page-header { margin-bottom: 24px; }
    .page-header h2 { font-size: 28px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
    .page-header p { color: #6b7280; font-size: 14px; margin: 0; }

    .filters-bar {
      display: flex;
      gap: 12px;
      align-items: center;
      background: #fff;
      border-radius: 12px;
      padding: 14px 18px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
      margin-bottom: 28px;
      flex-wrap: wrap;
    }

    .search-group {
      display: flex;
      align-items: center;
      flex: 1;
      border: 1.5px solid #e5e7eb;
      border-radius: 8px;
      padding: 0 12px;
      background: #f9fafb;
      min-width: 180px;
    }
    .search-group:focus-within { border-color: #f97316; background: #fff; }
    .search-group span { font-size: 15px; margin-right: 8px; }
    .search-group input { border: none; background: transparent; outline: none; padding: 10px 0; font-size: 14px; width: 100%; margin: 0; }

    .filters-bar select {
      border: 1.5px solid #e5e7eb;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      background: #f9fafb;
      outline: none;
      cursor: pointer;
      margin: 0;
      width: auto;
    }
    .filters-bar select:focus { border-color: #f97316; }

    .search-btn {
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 10px 22px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    .search-btn:hover { opacity: 0.9; }

    .toast {
      background: #0f172a;
      color: #fff;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 14px;
      margin-bottom: 20px;
      display: inline-block;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
    }

    .product-card {
      background: #fff;
      border-radius: 14px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07);
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .product-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }

    .product-img-wrap { position: relative; }
    .product-img-wrap img { width: 100%; height: 180px; object-fit: cover; display: block; }

    .out-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      background: #dc2626;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
    }

    .product-body { padding: 14px; }

    .category-tag {
      font-size: 11px;
      font-weight: 700;
      color: #f97316;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .product-body h3 { margin: 6px 0 10px; font-size: 15px; font-weight: 700; }
    .product-body h3 a { color: #0f172a; text-decoration: none; }
    .product-body h3 a:hover { color: #f97316; }

    .product-footer { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .price { font-size: 17px; font-weight: 800; color: #0f172a; }
    .stock { font-size: 12px; color: #16a34a; font-weight: 600; }
    .stock.low { color: #f97316; }

    .add-cart-btn {
      width: 100%;
      padding: 10px;
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    .add-cart-btn:hover:not(:disabled) { opacity: 0.9; }
    .add-cart-btn:disabled { background: #e5e7eb; color: #9ca3af; cursor: not-allowed; }

    .empty { color: #6b7280; font-size: 15px; }
  `]
})
export class ProductListComponent implements OnInit {

  products: Product[] = [];
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  keyword = '';
  toastMessage = '';

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private route: ActivatedRoute,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(categories => this.categories = categories);
    this.route.queryParams.subscribe(params => {
      this.selectedCategoryId = params['categoryId'] ? +params['categoryId'] : null;
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.productService.getAll(this.selectedCategoryId ?? undefined, this.keyword || undefined)
      .subscribe(products => this.products = products);
  }

  onFilterChange(): void {
    this.loadProducts();
  }

  addToCart(product: Product): void {
    this.cartService.addItem({ productId: product.id, quantity: 1 }).subscribe({
      next: () => this.showToast(`${product.name} added to cart!`),
      error: (err) => this.showToast(err?.error?.message ?? 'Could not add to cart')
    });
  }

  private showToast(message: string): void {
    this.toastMessage = message;
    setTimeout(() => this.toastMessage = '', 2500);
  }
}
