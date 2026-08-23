export interface AuthResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SELLER';
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
  role?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
