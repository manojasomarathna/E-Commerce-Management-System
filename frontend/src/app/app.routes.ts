import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { sellerGuard } from './core/guards/seller.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  {
    path: 'products',
    loadComponent: () => import('./customer/components/product-list/product-list.component').then(m => m.ProductListComponent)
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./customer/components/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./customer/components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./customer/components/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import('./customer/components/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./customer/components/checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./customer/components/order-history/order-history.component').then(m => m.OrderHistoryComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'admin/products',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/components/products/admin-products.component').then(m => m.AdminProductsComponent)
  },
  {
    path: 'admin/categories',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/components/categories/admin-categories.component').then(m => m.AdminCategoriesComponent)
  },
  {
    path: 'admin/orders',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/components/orders/admin-orders.component').then(m => m.AdminOrdersComponent)
  },
  {
    path: 'seller',
    canActivate: [sellerGuard],
    loadComponent: () => import('./seller/components/dashboard/seller-dashboard.component').then(m => m.SellerDashboardComponent)
  },
  {
    path: 'seller/analytics',
    canActivate: [sellerGuard],
    loadComponent: () => import('./seller/components/analytics/seller-analytics.component').then(m => m.SellerAnalyticsComponent)
  },
  {
    path: 'seller/products',
    canActivate: [sellerGuard],
    loadComponent: () => import('./seller/components/products/seller-products.component').then(m => m.SellerProductsComponent)
  },
  { path: '**', redirectTo: 'products' }
];
