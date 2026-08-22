# 🛒 E-Commerce Management System

Full-stack E-Commerce Management System built with **Angular**, **Spring Boot**, and **MySQL**.

## 📁 Project Structure

```
ecommerce-management-system/
├── backend/     → Spring Boot REST API (Java 17, Maven, MySQL, JWT, Swagger)
└── frontend/    → Angular 17 standalone-component application
```

## 🛠️ Tech Stack

| Layer     | Technology                                          |
|-----------|------------------------------------------------------|
| Frontend  | Angular 17 (standalone components), TypeScript       |
| Backend   | Java 17, Spring Boot 3.3, Spring Security, JWT        |
| ORM       | Spring Data JPA / Hibernate                           |
| Database  | MySQL 8+                                              |
| API Docs  | Swagger / OpenAPI                                     |
| Build     | Maven (backend), Angular CLI + npm (frontend)         |

## ⚙️ Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm
- Angular CLI (`npm install -g @angular/cli`)
- MySQL 8.0+

## 🚀 Backend Setup

1. Create the database (or let `createDatabaseIfNotExist=true` handle it):
   ```sql
   CREATE DATABASE ecommerce_db;
   ```

2. Edit `backend/src/main/resources/application.properties` with your MySQL username/password:
   ```properties
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

3. Run the backend:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

   Backend runs at: `http://localhost:8080`
   Swagger UI: `http://localhost:8080/swagger-ui.html`

## 🚀 Frontend Setup

```bash
cd frontend
npm install
ng serve
```

Frontend runs at: `http://localhost:4200`

## 🔐 Authentication Flow

- Register/Login via `/api/auth/register` and `/api/auth/login` → returns a JWT.
- The Angular `authInterceptor` automatically attaches `Authorization: Bearer <token>` to every request.
- New users are created with role `CUSTOMER`. To create an `ADMIN` user, register normally then
  update the row's `role` column to `ADMIN` directly in MySQL:
  ```sql
  UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
  ```

## 📦 Core Modules Implemented

- **Auth**: register, login, JWT issuing & validation, role-based access (CUSTOMER / ADMIN)
- **Products**: browse, search, filter by category, admin CRUD, low-stock report
- **Categories**: browse, admin CRUD
- **Cart**: add/update/remove items, auto-created per user on registration
- **Orders**: checkout from cart (stock is decremented), order history, admin order-status management, sales stats

## 🔌 Key REST Endpoints

```
POST   /api/auth/register
POST   /api/auth/login

GET    /api/products
GET    /api/products/{id}
GET    /api/products/low-stock
POST   /api/products            (ADMIN)
PUT    /api/products/{id}       (ADMIN)
DELETE /api/products/{id}       (ADMIN)

GET    /api/categories
POST   /api/categories          (ADMIN)
PUT    /api/categories/{id}     (ADMIN)
DELETE /api/categories/{id}     (ADMIN)

GET    /api/cart
POST   /api/cart
PUT    /api/cart/{cartItemId}?quantity=X
DELETE /api/cart/{cartItemId}
DELETE /api/cart

POST   /api/orders
GET    /api/orders/my-orders
GET    /api/orders/{id}
GET    /api/orders/admin/all     (ADMIN)
GET    /api/orders/admin/stats   (ADMIN)
PUT    /api/orders/{id}/status   (ADMIN)
```

## 👨‍💻 Author

**Manoja Somarathna** — Software Engineering Student | Full-Stack Developer
