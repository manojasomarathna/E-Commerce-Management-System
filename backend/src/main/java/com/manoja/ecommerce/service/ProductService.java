package com.manoja.ecommerce.service;

import com.manoja.ecommerce.dto.ProductRequest;
import com.manoja.ecommerce.entity.Product;

import java.util.List;

public interface ProductService {
    List<Product> getAllProducts();
    List<Product> getProductsByCategory(Long categoryId);
    List<Product> searchProducts(String keyword);
    Product getProductById(Long id);
    Product createProduct(ProductRequest request);
    Product createProductBySeller(ProductRequest request, Long sellerId);
    Product updateProduct(Long id, ProductRequest request);
    Product updateProductBySeller(Long id, ProductRequest request, Long sellerId);
    void deleteProduct(Long id);
    void deleteProductBySeller(Long id, Long sellerId);
    List<Product> getLowStockProducts(int threshold);
    List<Product> getProductsBySeller(Long sellerId);
}
