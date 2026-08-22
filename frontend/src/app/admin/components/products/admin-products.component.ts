import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-products.component.html'
})
export class AdminProductsComponent implements OnInit {

  products: Product[] = [];
  categories: Category[] = [];
  editingId: number | null = null;
  showForm = false;
  errorMessage = '';

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stockQuantity: [0, [Validators.required, Validators.min(0)]],
    imageUrl: [''],
    categoryId: [null as number | null, Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.categoryService.getAll().subscribe(cats => this.categories = cats);
  }

  loadProducts(): void {
    this.productService.getAll().subscribe(products => this.products = products);
  }

  openCreateForm(): void {
    this.editingId = null;
    this.form.reset({ price: 0, stockQuantity: 0 });
    this.showForm = true;
  }

  openEditForm(product: Product): void {
    this.editingId = product.id;
    this.form.setValue({
      name: product.name,
      description: product.description ?? '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      imageUrl: product.imageUrl ?? '',
      categoryId: product.category?.id ?? null
    });
    this.showForm = true;
  }

  save(): void {
    if (this.form.invalid) return;
    this.errorMessage = '';

    const payload = this.form.getRawValue() as any;

    const request$ = this.editingId
      ? this.productService.update(this.editingId, payload)
      : this.productService.create(payload);

    request$.subscribe({
      next: () => {
        this.showForm = false;
        this.loadProducts();
      },
      error: (err) => this.errorMessage = err?.error?.message ?? 'Could not save product.'
    });
  }

  deleteProduct(id: number): void {
    if (!confirm('Are you sure you want to delete this product?')) return;
    this.productService.delete(id).subscribe(() => this.loadProducts());
  }

  cancel(): void {
    this.showForm = false;
  }
}
