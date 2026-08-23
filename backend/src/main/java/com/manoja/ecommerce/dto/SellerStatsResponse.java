package com.manoja.ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record SellerStatsResponse(
    BigDecimal totalRevenue,
    long totalOrders,
    long totalProductsSold,
    List<Map<String, Object>> monthlyRevenue,
    List<Map<String, Object>> topProducts
) {}
