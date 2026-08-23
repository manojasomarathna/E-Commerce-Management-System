package com.manoja.ecommerce.service.impl;

import com.manoja.ecommerce.dto.OrderRequest;
import com.manoja.ecommerce.entity.*;
import com.manoja.ecommerce.exception.BadRequestException;
import com.manoja.ecommerce.exception.ResourceNotFoundException;
import com.manoja.ecommerce.repository.*;
import com.manoja.ecommerce.service.EmailService;
import com.manoja.ecommerce.service.OrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public OrderServiceImpl(OrderRepository orderRepository, CartRepository cartRepository,
                             ProductRepository productRepository, UserRepository userRepository,
                             EmailService emailService) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Override
    public Order placeOrder(Long userId, OrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot place an order with an empty cart");
        }

        Order order = Order.builder()
                .user(user)
                .shippingAddress(request.getShippingAddress())
                .status(Order.OrderStatus.PENDING)
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();

            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new BadRequestException("Insufficient stock for product: " + product.getName());
            }

            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .priceAtPurchase(product.getPrice())
                    .build();

            order.getItems().add(orderItem);
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())));
        }

        order.setTotalAmount(total);
        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        // Email to customer and admin
        String customerEmail = user.getEmail();
        String customerName = user.getFullName();
        emailService.sendOrderConfirmation(savedOrder, customerEmail, customerName);
        emailService.sendOrderConfirmation(savedOrder, "manojamsomarathna07@gmail.com", "Admin");

        // Email to each unique seller whose products were ordered
        savedOrder.getItems().stream()
                .map(item -> item.getProduct().getSeller())
                .filter(seller -> seller != null)
                .collect(java.util.stream.Collectors.toMap(
                        com.manoja.ecommerce.entity.User::getId,
                        seller -> seller,
                        (a, b) -> a))
                .values()
                .forEach(seller -> emailService.sendSellerOrderNotification(savedOrder, seller));

        return savedOrder;
    }

    @Override
    public List<Order> getOrdersByUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Override
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }

    @Override
    public Order updateOrderStatus(Long id, Order.OrderStatus status) {
        Order order = getOrderById(id);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Override
    public OrderStats getOrderStats() {
        List<Order> allOrders = orderRepository.findAll();

        BigDecimal totalRevenue = allOrders.stream()
                .filter(o -> o.getStatus() != Order.OrderStatus.CANCELLED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pending = allOrders.stream().filter(o -> o.getStatus() == Order.OrderStatus.PENDING).count();
        long delivered = allOrders.stream().filter(o -> o.getStatus() == Order.OrderStatus.DELIVERED).count();

        return new OrderStats(allOrders.size(), totalRevenue, pending, delivered);
    }
}
