# Padisquare API

A REST API for vendor and product management built with NestJS and MongoDB.

## Tech Stack

- Framework: NestJS
- Database: MongoDB Atlas (Mongoose)
- Authentication: JWT (JSON Web Tokens)
- Validation: class-validator
- Language: TypeScript

## Features

- Vendor registration and login
- JWT authentication
- Product CRUD operations
- Vendor-scoped product isolation
- Pagination for product listing
- Soft delete for products
- Input validation and error handling

## Getting Started

### Prerequisites

- Node.js v18 or higher
- MongoDB Atlas account

### Installation

1. Clone the repository:
\```bash
git clone https://github.com/Stanley348/padisquare-api.git
cd padisquare-api
\```

2. Install dependencies:
\```bash
npm install --legacy-peer-deps
\```

3. Create a `.env` file in the root directory:
\```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
\```

4. Start the development server:
\```bash
npm run start:dev
\```

Server runs on `http://localhost:3000`

## API Endpoints

### Vendors


| POST | /api/v1/vendors/register | Register a new vendor | 
| POST | /api/v1/auth/login | Login vendor | 

### Products



| POST | /api/v1/products | Create a product | Yes |
| GET | /api/v1/products | Get all products (paginated) | Yes |
| GET | /api/v1/products/:id | Get product by ID | Yes |
| PATCH | /api/v1/products/:id | Update a product | Yes |
| DELETE | /api/v1/products/:id | Soft delete a product | Yes |

## Authentication

All product endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer your_jwt_token
```

Obtain a token by logging in via `POST /api/v1/auth/login`.

## Pagination

Get all products supports pagination via query parameters:
```
GET /api/v1/products?page=1&limit=10
```


| page | 1 | Page number |
| limit | 10 | Products per page |

## Design Decisions

### Layered Architecture
The project follows a strict three-layer architecture:
- Controller Layer — handles HTTP requests and responses only
- Service Layer — contains all business logic
- Database Layer — Mongoose models for data persistence

This separation ensures each layer has a single responsibility making the code easier to maintain and test.

### Vendor Isolation
Every product is linked to a vendor through a MongoDB ObjectId reference. All product queries are automatically scoped to the authenticated vendor ensuring complete data isolation between vendors.

### Soft Delete
Products are never permanently deleted. Instead an `isDeleted` flag is set to `true`. This preserves data integrity, enables recovery if needed, and maintains historical records.

### JWT Authentication
Stateless JWT authentication is implemented using Passport.js with a custom JwtStrategy. Tokens expire after 7 days. The vendor identity is extracted from the token on every protected request eliminating the need for session storage.

### Security
- Passwords are hashed using bcrypt with 12 salt rounds
- JWT tokens are signed with a secret key
- Vendor cannot access or modify another vendor's products
- Sensitive data like passwords are excluded from all responses

## Project Structure
```
src/
├── auth/
│   ├── decorators/
│   │   └── current-vendor.decorator.ts
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   ├── strategies/
│   │   └── jwt.strategy.ts
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   └── auth.service.ts
├── products/
│   ├── dto/
│   │   ├── create-product.dto.ts
│   │   └── update-product.dto.ts
│   ├── schemas/
│   │   └── product.schema.ts
│   ├── products.controller.ts
│   ├── products.module.ts
│   └── products.service.ts
├── vendors/
│   ├── dto/
│   │   ├── create-vendor.dto.ts
│   │   └── login-vendor.dto.ts
│   ├── schemas/
│   │   └── vendor.schema.ts
│   ├── vendors.controller.ts
│   ├── vendors.module.ts
│   └── vendors.service.ts
├── app.module.ts
└── main.ts
```

## Author

Chukwuemeka Sunday Nwachukwu
Backend Developer Intern — Fardelins Technologies Ltd