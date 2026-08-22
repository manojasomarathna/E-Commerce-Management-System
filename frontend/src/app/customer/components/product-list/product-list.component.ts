import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  templateUrl: './product-list.component.html'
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
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(categories => this.categories = categories);
    this.loadProducts();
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
