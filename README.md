# E-commerce Management API

Module 1 implements product management with Node.js, Express, and MongoDB.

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

Run the model validation tests with `npm test`.
