package com.manoja.ecommerce.service;

import com.manoja.ecommerce.dto.CartItemRequest;
import com.manoja.ecommerce.entity.Cart;

public interface CartService {
    Cart getCartByUser(Long userId);
    Cart addItemToCart(Long userId, CartItemRequest request);
    Cart updateCartItem(Long userId, Long cartItemId, int quantity);
    Cart removeCartItem(Long userId, Long cartItemId);
    void clearCart(Long userId);
}
