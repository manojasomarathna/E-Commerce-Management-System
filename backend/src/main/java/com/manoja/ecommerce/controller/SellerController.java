package com.manoja.ecommerce.controller;

import com.manoja.ecommerce.dto.ProductRequest;
import com.manoja.ecommerce.dto.SellerStatsResponse;
import com.manoja.ecommerce.entity.OrderItem;
import com.manoja.ecommerce.entity.Product;
import com.manoja.ecommerce.repository.OrderItemRepository;
import com.manoja.ecommerce.security.SecurityUtil;
import com.manoja.ecommerce.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/seller")
public class SellerController {

    private final ProductService productService;
    private final SecurityUtil securityUtil;
    private final OrderItemRepository orderItemRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public SellerController(ProductService productService, SecurityUtil securityUtil,
                             OrderItemRepository orderItemRepository) {
        this.productService = productService;
        this.securityUtil = securityUtil;
        this.orderItemRepository = orderItemRepository;
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
        String ext = file.getOriginalFilename() != null && file.getOriginalFilename().contains(".")
                ? file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf("."))
                : ".jpg";
        String filename = UUID.randomUUID() + ext;
        Path dir = Paths.get(uploadDir);
        Files.createDirectories(dir);
        Files.copy(file.getInputStream(), dir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        return ResponseEntity.ok(Map.of("url", "/uploads/" + filename));
    }

    @GetMapping("/stats")
    public ResponseEntity<SellerStatsResponse> getStats() {
        Long sellerId = securityUtil.getCurrentUserId();
        List<OrderItem> items = orderItemRepository.findBySellerIdNotCancelled(sellerId);

        BigDecimal totalRevenue = items.stream()
                .map(i -> i.getPriceAtPurchase().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalProductsSold = items.stream().mapToLong(OrderItem::getQuantity).sum();

        Set<Long> orderIds = items.stream().map(i -> i.getOrder().getId()).collect(Collectors.toSet());

        // Monthly revenue
        List<Object[]> raw = orderItemRepository.monthlyRevenueBySellerRaw(sellerId);
        List<Map<String, Object>> monthly = raw.stream()
                .map(r -> Map.<String, Object>of("month", r[0], "revenue", r[1]))
                .toList();

        // Top 5 products by revenue
        Map<String, BigDecimal> productRevMap = new LinkedHashMap<>();
        for (OrderItem item : items) {
            String name = item.getProduct().getName();
            BigDecimal rev = item.getPriceAtPurchase().multiply(BigDecimal.valueOf(item.getQuantity()));
            productRevMap.merge(name, rev, BigDecimal::add);
        }
        List<Map<String, Object>> topProducts = productRevMap.entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(5)
                .map(e -> Map.<String, Object>of("name", e.getKey(), "revenue", e.getValue()))
                .toList();

        return ResponseEntity.ok(new SellerStatsResponse(
                totalRevenue, orderIds.size(), totalProductsSold, monthly, topProducts));
    }

    @GetMapping("/products")
    public ResponseEntity<List<Product>> myProducts() {
        Long sellerId = securityUtil.getCurrentUserId();
        return ResponseEntity.ok(productService.getProductsBySeller(sellerId));
    }

    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@Valid @RequestBody ProductRequest request) {
        Long sellerId = securityUtil.getCurrentUserId();
        return ResponseEntity.ok(productService.createProductBySeller(request, sellerId));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        Long sellerId = securityUtil.getCurrentUserId();
        return ResponseEntity.ok(productService.updateProductBySeller(id, request, sellerId));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        Long sellerId = securityUtil.getCurrentUserId();
        productService.deleteProductBySeller(id, sellerId);
        return ResponseEntity.noContent().build();
    }
}
