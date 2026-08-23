import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { SellerService } from '../../../core/services/seller.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-seller-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h2>📦 My Products</h2>
        <button class="add-btn" (click)="openCreateForm()">➕ Add Product</button>
      </div>

      @if (showForm) {
        <div class="form-card">
          <h3>{{ editingId ? 'Edit Product' : 'New Product' }}</h3>
          <form [formGroup]="form" (ngSubmit)="save()">
            <div class="form-row">
              <div class="form-group">
                <label>Product Name</label>
                <input type="text" formControlName="name" placeholder="Enter product name">
              </div>
              <div class="form-group">
                <label>Category</label>
                <select formControlName="categoryId">
                  <option [ngValue]="null" disabled>Select category</option>
                  @for (cat of categories; track cat.id) {
                    <option [ngValue]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea formControlName="description" rows="2" placeholder="Product description"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Price (Rs.)</label>
                <input type="number" step="0.01" formControlName="price" placeholder="0.00">
              </div>
              <div class="form-group">
                <label>Stock Quantity</label>
                <input type="number" formControlName="stockQuantity" placeholder="0">
              </div>
            </div>
            <div class="form-group">
              <label>Product Image</label>
              <div class="image-upload-area" (click)="fileInput.click()">
                @if (imagePreview) {
                  <img [src]="imagePreview" alt="preview">
                } @else {
                  <div class="upload-placeholder">
                    <span>📷</span>
                    <p>Click to upload image</p>
                    <small>JPG, PNG up to 5MB</small>
                  </div>
                }
              </div>
              <input #fileInput type="file" accept="image/*" style="display:none" (change)="onFileSelected($event)">
              @if (uploading) { <small style="color:#f97316">Uploading...</small> }
            </div>
            <div class="form-group">
              <label>Or paste Image URL</label>
              <input type="text" formControlName="imageUrl" placeholder="https://...">
            </div>
            @if (errorMessage) {
              <p class="error-text">{{ errorMessage }}</p>
            }
            <div class="form-actions">
              <button class="save-btn" type="submit" [disabled]="form.invalid">{{ editingId ? 'Update' : 'Save' }}</button>
              <button class="cancel-btn" type="button" (click)="cancel()">Cancel</button>
            </div>
          </form>
        </div>
      }

      <div class="products-grid">
        @for (p of products; track p.id) {
          <div class="product-card">
            <img [src]="p.imageUrl || 'https://placehold.co/300x200?text=No+Image'" alt="{{ p.name }}">
            <div class="product-body">
              <span class="category-tag">{{ p.category?.name }}</span>
              <h3>{{ p.name }}</h3>
              <div class="product-footer">
                <span class="price">Rs. {{ p.price | number:'1.2-2' }}</span>
                <span class="stock" [class.low]="p.stockQuantity <= 5 && p.stockQuantity > 0" [class.out]="p.stockQuantity === 0">
                  {{ p.stockQuantity === 0 ? 'Out of stock' : p.stockQuantity + ' left' }}
                </span>
              </div>
              <div class="card-actions">
                <button class="edit-btn" (click)="openEditForm(p)">✏️ Edit</button>
                <button class="delete-btn" (click)="deleteProduct(p.id)">🗑️ Delete</button>
              </div>
            </div>
          </div>
        } @empty {
          <div class="empty">
            <p>No products yet. Add your first product!</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 1100px; margin: 0 auto; padding: 24px 20px; }

    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .page-header h2 { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; }

    .add-btn { background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; border: none; border-radius: 8px; padding: 10px 20px; font-size: 14px; font-weight: 700; cursor: pointer; }

    .form-card { background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 2px 16px rgba(0,0,0,0.08); margin-bottom: 24px; }
    .form-card h3 { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 20px; }

    .form-row { display: flex; gap: 16px; }
    .form-group { flex: 1; margin-bottom: 14px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 6px; }
    .form-group input, .form-group select, .form-group textarea {
      width: 100%; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 10px 12px;
      font-size: 14px; outline: none; margin: 0; background: #f9fafb;
    }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #f97316; background: #fff; }
    .form-group textarea { resize: none; }

    .form-actions { display: flex; gap: 10px; margin-top: 4px; }
    .save-btn { background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; border: none; border-radius: 8px; padding: 10px 24px; font-size: 14px; font-weight: 700; cursor: pointer; }
    .save-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .cancel-btn { background: #f1f5f9; color: #374151; border: none; border-radius: 8px; padding: 10px 20px; font-size: 14px; font-weight: 600; cursor: pointer; }

    .image-upload-area {
      border: 2px dashed #e5e7eb;
      border-radius: 10px;
      cursor: pointer;
      overflow: hidden;
      height: 140px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f9fafb;
      transition: border-color 0.2s;
    }
    .image-upload-area:hover { border-color: #f97316; }
    .image-upload-area img { width: 100%; height: 100%; object-fit: cover; }
    .upload-placeholder { text-align: center; color: #9ca3af; }
    .upload-placeholder span { font-size: 32px; }
    .upload-placeholder p { margin: 6px 0 2px; font-size: 13px; font-weight: 600; }
    .upload-placeholder small { font-size: 11px; }

    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }

    .product-card { background: #fff; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.07); overflow: hidden; }
    .product-card img { width: 100%; height: 160px; object-fit: cover; display: block; }
    .product-body { padding: 14px; }

    .category-tag { font-size: 11px; font-weight: 700; color: #f97316; text-transform: uppercase; }
    .product-body h3 { font-size: 15px; font-weight: 700; color: #0f172a; margin: 6px 0 10px; }

    .product-footer { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .price { font-size: 16px; font-weight: 800; color: #0f172a; }
    .stock { font-size: 12px; color: #16a34a; font-weight: 600; }
    .stock.low { color: #f97316; }
    .stock.out { color: #dc2626; }

    .card-actions { display: flex; gap: 8px; }
    .edit-btn { flex: 1; padding: 8px; background: #f1f5f9; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .edit-btn:hover { background: #e2e8f0; }
    .delete-btn { flex: 1; padding: 8px; background: #fef2f2; color: #dc2626; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .delete-btn:hover { background: #fee2e2; }

    .empty { grid-column: 1/-1; text-align: center; padding: 60px; color: #6b7280; }
  `]
})
export class SellerProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  showForm = false;
  editingId: number | null = null;
  errorMessage = '';
  imagePreview: string | null = null;
  uploading = false;

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    price: [null as number | null, [Validators.required, Validators.min(0.01)]],
    stockQuantity: [null as number | null, [Validators.required, Validators.min(0)]],
    imageUrl: [''],
    categoryId: [null as number | null, Validators.required]
  });

  constructor(private sellerService: SellerService, private categoryService: CategoryService, private fb: FormBuilder, private http: HttpClient) {}

  ngOnInit(): void {
    this.sellerService.getMyProducts().subscribe(p => this.products = p);
    this.categoryService.getAll().subscribe(c => this.categories = c);
  }

  openCreateForm(): void {
    this.editingId = null;
    this.form.reset();
    this.imagePreview = null;
    this.showForm = true;
    this.errorMessage = '';
  }

  openEditForm(p: Product): void {
    this.editingId = p.id;
    this.imagePreview = p.imageUrl || null;
    this.form.patchValue({ name: p.name, description: p.description, price: p.price, stockQuantity: p.stockQuantity, imageUrl: p.imageUrl, categoryId: p.category?.id });
    this.showForm = true;
    this.errorMessage = '';
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    // Show local preview immediately
    const reader = new FileReader();
    reader.onload = (e) => this.imagePreview = e.target?.result as string;
    reader.readAsDataURL(file);

    this.uploading = true;
    const formData = new FormData();
    formData.append('file', file);
    this.http.post<{ url: string }>(`${environment.apiBaseUrl}/seller/upload`, formData).subscribe({
      next: (res) => {
        const fullUrl = `http://localhost:8080${res.url}`;
        this.form.patchValue({ imageUrl: fullUrl });
        this.imagePreview = fullUrl;
        this.uploading = false;
      },
      error: () => { this.uploading = false; this.errorMessage = 'Image upload failed'; }
    });
  }

  save(): void {
    if (this.form.invalid) return;
    const req = this.form.getRawValue() as any;
    if (this.editingId) {
      this.sellerService.updateProduct(this.editingId, req).subscribe({
        next: (updated) => { this.products = this.products.map(p => p.id === updated.id ? updated : p); this.cancel(); },
        error: (err) => this.errorMessage = err?.error?.message ?? 'Failed to update'
      });
    } else {
      this.sellerService.createProduct(req).subscribe({
        next: (created) => { this.products = [created, ...this.products]; this.cancel(); },
        error: (err) => this.errorMessage = err?.error?.message ?? 'Failed to create'
      });
    }
  }

  deleteProduct(id: number): void {
    if (!confirm('Delete this product?')) return;
    this.sellerService.deleteProduct(id).subscribe(() => this.products = this.products.filter(p => p.id !== id));
  }

  cancel(): void { this.showForm = false; this.editingId = null; this.imagePreview = null; this.form.reset(); }
}
