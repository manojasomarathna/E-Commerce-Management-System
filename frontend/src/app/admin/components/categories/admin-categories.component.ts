import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-categories.component.html'
})
export class AdminCategoriesComponent implements OnInit {

  categories: Category[] = [];
  editingId: number | null = null;
  showForm = false;
  errorMessage = '';

  form = this.fb.group({
    name: ['', Validators.required],
    description: ['']
  });

  constructor(private fb: FormBuilder, private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.categoryService.getAll().subscribe(cats => this.categories = cats);
  }

  openCreateForm(): void {
    this.editingId = null;
    this.form.reset();
    this.showForm = true;
  }

  openEditForm(cat: Category): void {
    this.editingId = cat.id;
    this.form.setValue({ name: cat.name, description: cat.description ?? '' });
    this.showForm = true;
  }

  save(): void {
    if (this.form.invalid) return;
    this.errorMessage = '';

    const payload = this.form.getRawValue() as any;
    const request$ = this.editingId
      ? this.categoryService.update(this.editingId, payload)
      : this.categoryService.create(payload);

    request$.subscribe({
      next: () => {
        this.showForm = false;
        this.load();
      },
      error: (err) => this.errorMessage = err?.error?.message ?? 'Could not save category.'
    });
  }

  deleteCategory(id: number): void {
    if (!confirm('Delete this category? Products under it may be affected.')) return;
    this.categoryService.delete(id).subscribe(() => this.load());
  }

  cancel(): void {
    this.showForm = false;
  }
}
