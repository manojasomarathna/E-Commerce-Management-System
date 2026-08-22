package com.manoja.ecommerce.dto;

import com.manoja.ecommerce.entity.Order;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OrderStatusRequest {

    @NotNull(message = "Status is required")
    private Order.OrderStatus status;
}
