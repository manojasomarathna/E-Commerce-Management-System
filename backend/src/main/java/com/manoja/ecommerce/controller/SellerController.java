package com.manoja.ecommerce.controller;

import com.manoja.ecommerce.dto.ProductRequest;
import com.manoja.ecommerce.entity.Product;
import com.manoja.ecommerce.security.SecurityUtil;
import com.manoja.ecommerce.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/seller")
public class SellerController {

    private final ProductService productService;
    private final SecurityUtil securityUtil;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public SellerController(ProductService productService, SecurityUtil securityUtil) {
        this.productService = productService;
        this.securityUtil = securityUtil;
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
