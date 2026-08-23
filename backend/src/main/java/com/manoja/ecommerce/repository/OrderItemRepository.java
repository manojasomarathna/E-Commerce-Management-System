package com.manoja.ecommerce.repository;

import com.manoja.ecommerce.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("SELECT oi FROM OrderItem oi WHERE oi.product.seller.id = :sellerId AND oi.order.status != 'CANCELLED'")
    List<OrderItem> findBySellerIdNotCancelled(@Param("sellerId") Long sellerId);

    @Query("SELECT FUNCTION('DATE_FORMAT', oi.order.createdAt, '%Y-%m') as month, SUM(oi.priceAtPurchase * oi.quantity) " +
           "FROM OrderItem oi WHERE oi.product.seller.id = :sellerId AND oi.order.status != 'CANCELLED' " +
           "GROUP BY FUNCTION('DATE_FORMAT', oi.order.createdAt, '%Y-%m') ORDER BY month")
    List<Object[]> monthlyRevenueBySellerRaw(@Param("sellerId") Long sellerId);
}
