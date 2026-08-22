import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';
import { OrderStats } from '../../../core/models/order.model';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {

  stats: OrderStats | null = null;
  lowStockProducts: Product[] = [];

  constructor(private orderService: OrderService, private productService: ProductService) {}

  ngOnInit(): void {
    this.orderService.getStats().subscribe(stats => this.stats = stats);
    this.productService.getLowStock(10).subscribe(products => this.lowStockProducts = products);
  }
}
