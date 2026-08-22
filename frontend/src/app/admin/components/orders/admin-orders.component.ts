import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html'
})
export class AdminOrdersComponent implements OnInit {

  orders: Order[] = [];
  statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.orderService.getAllOrders().subscribe(orders => this.orders = orders);
  }

  changeStatus(order: Order, status: OrderStatus): void {
    this.orderService.updateStatus(order.id, status).subscribe(() => this.load());
  }

  badgeClass(status: string): string {
    return 'badge badge-' + status.toLowerCase();
  }
}
