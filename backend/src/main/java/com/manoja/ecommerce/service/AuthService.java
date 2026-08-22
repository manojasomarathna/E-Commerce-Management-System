package com.manoja.ecommerce.service;

import com.manoja.ecommerce.dto.AuthResponse;
import com.manoja.ecommerce.dto.LoginRequest;
import com.manoja.ecommerce.dto.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
