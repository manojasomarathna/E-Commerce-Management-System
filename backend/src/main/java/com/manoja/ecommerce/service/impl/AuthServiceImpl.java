package com.manoja.ecommerce.service.impl;

import com.manoja.ecommerce.dto.AuthResponse;
import com.manoja.ecommerce.dto.LoginRequest;
import com.manoja.ecommerce.dto.RegisterRequest;
import com.manoja.ecommerce.entity.Cart;
import com.manoja.ecommerce.entity.User;
import com.manoja.ecommerce.exception.BadRequestException;
import com.manoja.ecommerce.repository.CartRepository;
import com.manoja.ecommerce.repository.UserRepository;
import com.manoja.ecommerce.security.JwtUtil;
import com.manoja.ecommerce.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(UserRepository userRepository, CartRepository cartRepository,
                            PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("An account with this email already exists");
        }

        User.Role userRole = User.Role.CUSTOMER;
        if ("SELLER".equalsIgnoreCase(request.getRole())) {
            userRole = User.Role.SELLER;
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .address(request.getAddress())
                .role(userRole)
                .build();

        user = userRepository.save(user);

        if (userRole == User.Role.CUSTOMER) {
            Cart cart = Cart.builder().user(user).build();
            cartRepository.save(cart);
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }
}
