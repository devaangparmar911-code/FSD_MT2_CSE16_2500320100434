# E-commerce Management API

Modules 1, 2, and 3 implement product, shopping cart, and order management with Node.js, Express, and MongoDB.

## Run locally

1. Install Node.js and make sure MongoDB is running locally, or prepare a MongoDB connection string.
2. Open a terminal in `ecommerce-management` and install the dependencies:

   ```powershell
   cd ecommerce-management
   npm install
   ```

3. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string.
4. Start the API:

   ```powershell
   npm run dev
   ```

The API listens on port `3005` by default. It can also use the `PORT` value set in `.env`.

## Product endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/products` | Create a product |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Get a product by MongoDB ID |
| PUT | `/api/products/:id` | Update product fields |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/cart` | Add a product to a user's cart |
| GET | `/api/cart/:userName` | Retrieve a user's cart items |
| PUT | `/api/cart/:id` | Update a cart item's quantity |
| DELETE | `/api/cart/:id` | Remove a cart item |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders` | Retrieve all orders |
| GET | `/api/orders/:id` | Retrieve an order by MongoDB ID |
| PUT | `/api/orders/:id/status` | Update an order's status |

Example request body for creating a product:

```json
{
  "name": "Notebook",
  "category": "Stationery",
  "price": 4.5,
  "stock": 12,
  "description": "A lined notebook"
}
```

`createdAt` is set automatically by MongoDB/Mongoose. The API returns `400` for invalid input or IDs and `404` when a valid product ID is not found.

For `POST /api/cart`, provide `username`, `productId`, and `quantity`. The product must exist, and the requested quantity cannot exceed its current stock. Cart responses populate `productId` with the associated product.

For `POST /api/orders`, provide `username` and a non-empty `products` array containing `{ "productId": "...", "quantity": 1 }` entries. The API checks that each product exists and that the combined requested quantities do not exceed stock. It calculates `totalAmount` from current product prices and saves each product's name and price with the order. The order status defaults to `pending`; update it with `{ "orderStatus": "shipped" }` at `PUT /api/orders/:id/status`.

Run the model validation tests with `npm test`.
