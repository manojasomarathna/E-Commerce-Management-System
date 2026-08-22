package com.manoja.ecommerce.service;

import com.manoja.ecommerce.dto.OrderRequest;
import com.manoja.ecommerce.entity.Order;

import java.util.List;

public interface OrderService {
    Order placeOrder(Long userId, OrderRequest request);
    List<Order> getOrdersByUser(Long userId);
    List<Order> getAllOrders();
    Order getOrderById(Long id);
    Order updateOrderStatus(Long id, Order.OrderStatus status);
    OrderStats getOrderStats();

    record OrderStats(long totalOrders, java.math.BigDecimal totalRevenue,
                       long pendingOrders, long deliveredOrders) {}
}
