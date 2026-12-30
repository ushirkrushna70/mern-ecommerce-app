# E-Commerce App – Full-Stack Online Shopping Platform

A full-stack e-commerce web application built using the MERN stack. This application provides a complete online shopping experience with secure user authentication, product browsing, shopping cart management, order placement, and an administrative dashboard.

## Prerequisites

Make sure the following software is installed:

- Node.js 20 or later
- npm (Node Package Manager)
- MongoDB Community Server (running locally) or MongoDB Atlas

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ushirkrushna70/mern-ecommerce-app.git
cd mern-ecommerce-app
```

### 2. Install Dependencies

Open the terminal in the project root directory and run:

```bash
npm run install-all
```

This command installs the dependencies required for the frontend, backend, and root project.

### 3. Configure Environment Variables

Navigate to the `server` directory and create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=your_long_random_secret
```

**MongoDB Configuration:**
- Make sure MongoDB Community Server is running for local development.
- Alternatively, use MongoDB Atlas and update the `MONGO_URI` connection string.

**JWT Configuration:**
- Generate a strong, long, random secret.
- Set it as the value of `JWT_SECRET`.
- Never expose your environment variables or database credentials publicly.

### 4. Seed Sample Data

Run the following command only once to initialize the database with sample products and an administrator account:

```bash
npm run seed --prefix server
```

### 5. Start the Application

From the project root directory, execute:

```bash
npm run dev
```

### 6. Open the Application

Launch your browser and visit:

**Frontend:** http://localhost:5173

## Admin Login

Use the following development credentials to access the admin dashboard:

- **Email:** admin@shop.com
- **Password:** admin123

**Security Note:** Change the default administrator password before deploying the application publicly.

## Key Features

### 1. User Authentication and Authorization
- User Registration and Login
- JWT-Based Authentication
- Role-Based Access Control
- Separate Admin and Customer Roles
- Protected Routes

### 2. Product Management
- Browse Products
- Product Search Functionality
- Category-Based Filtering
- Product Sorting
- Pagination
- Product Stock Availability

### 3. Shopping Cart
- Add Products to Cart
- Remove Products from Cart
- Update Product Quantities
- Redux Toolkit Cart Management
- Stock Availability Validation

### 4. Order Management
- Cash on Delivery (COD)
- Place Customer Orders
- Order Tracking
- Order Status Management
- Order History

### 5. Admin Dashboard
- Administrative Dashboard
- Product and Inventory Management
- Order Management
- Customer Order Monitoring
- Admin Role Authorization

## Technology Stack

- **Frontend:** React.js
- **Backend:** Node.js
- **Backend Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT
- **State Management:** Redux Toolkit
- **API Communication:** REST APIs
- **Package Manager:** npm

## Project Structure

```text
ecommerce-app/
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── index.js
│   ├── .env.example
│   └── package.json
│
├── package.json
├── package-lock.json
└── .gitignore
```

## Available Scripts

**Install all dependencies:**

```bash
npm run install-all
```

**Seed the database:**

```bash
npm run seed --prefix server
```

**Start the application:**

```bash
npm run dev
```

## Security Best Practices

1. Use a strong JWT secret.
2. Never upload `.env` files to GitHub.
3. Change default administrator credentials.
4. Keep database credentials private.
5. Implement proper role-based authorization.
6. Validate user inputs and API requests.
7. Use HTTPS in production.

## Author

**Ushir Krushna**

## License

This project is developed for educational, learning, and portfolio purposes.
