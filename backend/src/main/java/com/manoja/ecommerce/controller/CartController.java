package com.manoja.ecommerce.controller;

import com.manoja.ecommerce.dto.CartItemRequest;
import com.manoja.ecommerce.entity.Cart;
import com.manoja.ecommerce.security.SecurityUtil;
import com.manoja.ecommerce.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final SecurityUtil securityUtil;

    public CartController(CartService cartService, SecurityUtil securityUtil) {
        this.cartService = cartService;
        this.securityUtil = securityUtil;
    }

    @GetMapping
    public ResponseEntity<Cart> getCart() {
        return ResponseEntity.ok(cartService.getCartByUser(securityUtil.getCurrentUserId()));
    }

    @PostMapping
    public ResponseEntity<Cart> addItem(@Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addItemToCart(securityUtil.getCurrentUserId(), request));
    }

    @PutMapping("/{cartItemId}")
    public ResponseEntity<Cart> updateItem(@PathVariable Long cartItemId, @RequestParam int quantity) {
        return ResponseEntity.ok(cartService.updateCartItem(securityUtil.getCurrentUserId(), cartItemId, quantity));
    }

    @DeleteMapping("/{cartItemId}")
    public ResponseEntity<Cart> removeItem(@PathVariable Long cartItemId) {
        return ResponseEntity.ok(cartService.removeCartItem(securityUtil.getCurrentUserId(), cartItemId));
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart() {
        cartService.clearCart(securityUtil.getCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
