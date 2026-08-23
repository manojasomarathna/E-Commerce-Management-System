package com.manoja.ecommerce.service.impl;

import com.manoja.ecommerce.dto.ProductRequest;
import com.manoja.ecommerce.entity.Category;
import com.manoja.ecommerce.entity.Product;
import com.manoja.ecommerce.entity.User;
import com.manoja.ecommerce.exception.BadRequestException;
import com.manoja.ecommerce.exception.ResourceNotFoundException;
import com.manoja.ecommerce.repository.CategoryRepository;
import com.manoja.ecommerce.repository.ProductRepository;
import com.manoja.ecommerce.repository.UserRepository;
import com.manoja.ecommerce.service.ProductService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public ProductServiceImpl(ProductRepository productRepository, CategoryRepository categoryRepository, UserRepository userRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<Product> getAllProducts() {
        return productRepository.findByActiveTrue();
    }

    @Override
    public List<Product> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndActiveTrue(categoryId);
    }

    @Override
    public List<Product> searchProducts(String keyword) {
        return productRepository.searchByKeyword(keyword);
    }

    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    @Override
    public Product createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Product product = Product.builder()
                .name(request.getName()).description(request.getDescription())
                .price(request.getPrice()).stockQuantity(request.getStockQuantity())
                .imageUrl(request.getImageUrl()).category(category).active(true).build();
        return productRepository.save(product);
    }

    @Override
    public Product createProductBySeller(ProductRequest request, Long sellerId) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("Seller not found"));
        Product product = Product.builder()
                .name(request.getName()).description(request.getDescription())
                .price(request.getPrice()).stockQuantity(request.getStockQuantity())
                .imageUrl(request.getImageUrl()).category(category).seller(seller).active(true).build();
        return productRepository.save(product);
    }

    @Override
    public Product updateProduct(Long id, ProductRequest request) {
        Product product = getProductById(id);
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        product.setName(request.getName()); product.setDescription(request.getDescription());
        product.setPrice(request.getPrice()); product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl()); product.setCategory(category);
        return productRepository.save(product);
    }

    @Override
    public Product updateProductBySeller(Long id, ProductRequest request, Long sellerId) {
        Product product = getProductById(id);
        if (product.getSeller() == null || !product.getSeller().getId().equals(sellerId)) {
            throw new BadRequestException("You can only edit your own products");
        }
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        product.setName(request.getName()); product.setDescription(request.getDescription());
        product.setPrice(request.getPrice()); product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl()); product.setCategory(category);
        return productRepository.save(product);
    }

    @Override
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        product.setActive(false);
        productRepository.save(product);
    }

    @Override
    public void deleteProductBySeller(Long id, Long sellerId) {
        Product product = getProductById(id);
        if (product.getSeller() == null || !product.getSeller().getId().equals(sellerId)) {
            throw new BadRequestException("You can only delete your own products");
        }
        product.setActive(false);
        productRepository.save(product);
    }

    @Override
    public List<Product> getLowStockProducts(int threshold) {
        return productRepository.findByStockQuantityLessThan(threshold);
    }

    @Override
    public List<Product> getProductsBySeller(Long sellerId) {
        return productRepository.findBySellerIdAndActiveTrue(sellerId);
    }
}
