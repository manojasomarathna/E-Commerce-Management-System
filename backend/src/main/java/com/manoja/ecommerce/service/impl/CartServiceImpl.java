package com.manoja.ecommerce.service.impl;

import com.manoja.ecommerce.dto.CartItemRequest;
import com.manoja.ecommerce.entity.Cart;
import com.manoja.ecommerce.entity.CartItem;
import com.manoja.ecommerce.entity.Product;
import com.manoja.ecommerce.exception.BadRequestException;
import com.manoja.ecommerce.exception.ResourceNotFoundException;
import com.manoja.ecommerce.repository.CartItemRepository;
import com.manoja.ecommerce.repository.CartRepository;
import com.manoja.ecommerce.repository.ProductRepository;
import com.manoja.ecommerce.service.CartService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public CartServiceImpl(CartRepository cartRepository, CartItemRepository cartItemRepository,
                            ProductRepository productRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    @Override
    public Cart getCartByUser(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));
    }

    @Override
    public Cart addItemToCart(Long userId, CartItemRequest request) {
        Cart cart = getCartByUser(userId);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        if (product.getStockQuantity() < request.getQuantity()) {
            throw new BadRequestException("Insufficient stock for product: " + product.getName());
        }

        var existingItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId());

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            cartItemRepository.save(item);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build();
            cart.getItems().add(item);
            cartItemRepository.save(item);
        }

        return getCartByUser(userId);
    }

    @Override
    public Cart updateCartItem(Long userId, Long cartItemId, int quantity) {
        Cart cart = getCartByUser(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found: " + cartItemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("This cart item does not belong to the current user");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }

        return getCartByUser(userId);
    }

    @Override
    public Cart removeCartItem(Long userId, Long cartItemId) {
        return updateCartItem(userId, cartItemId, 0);
    }

    @Override
    public void clearCart(Long userId) {
        Cart cart = getCartByUser(userId);
        cart.getItems().clear();
        cartRepository.save(cart);
    }
}
