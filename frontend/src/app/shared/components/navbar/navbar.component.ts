import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {

  categories: Category[] = [];
  activeCat: number | null = null;

  constructor(public auth: AuthService, private router: Router, private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(c => this.categories = c);
  }

  filterCategory(categoryId: number | null): void {
    this.activeCat = categoryId;
    this.router.navigate(['/products'], { queryParams: categoryId ? { categoryId } : {} });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  goToProducts(): void {
    this.activeCat = null;
    this.router.navigate(['/products']);
  }
}
