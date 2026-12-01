# gmc-nosql-sql-crud

Node.js and Express REST API implementing identical Product CRUD operations with both MongoDB (`Mongoose`) and MySQL (`mysql2`).

## Product Schema

| Field | Type | Constraints |
| :--- | :--- | :--- |
| `id` | Auto-generated (`_id` in MongoDB, `INT AUTO_INCREMENT` in MySQL) | Primary key |
| `name` | String | Required |
| `price` | Number | Required (`>= 0`) |
| `category` | String | Optional (`null` by default) |
| `inStock` | Boolean | Default `true` |

- MongoDB model: `models/Product.js`
- MySQL schema: `sql/schema.sql` (and auto-initialized via `initProductsTable()` in `config/mysql.js`)

## Controllers & Endpoints

Both controllers share the same validation (`utils/validateProduct.js`) and return consistent JSON responses:

### NoSQL (`controllers/NoSQLcontroller.js`)

- `POST /nosql/products` — Create a product
- `GET /nosql/products` — Get all products
- `GET /nosql/products/:id` — Get a product by ID
- `PUT /nosql/products/:id` — Update a product
- `DELETE /nosql/products/:id` — Delete a product

### SQL (`controllers/SQLcontroller.js`)

Uses parameterized SQL queries (`?` placeholders) via `mysql2/promise`:

- `POST /sql/products` — Create a product
- `GET /sql/products` — Get all products
- `GET /sql/products/:id` — Get a product by ID
- `PUT /sql/products/:id` — Update a product
- `DELETE /sql/products/:id` — Delete a product

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

To create the MySQL database and table manually:

```bash
mysql -u root -p < sql/schema.sql
```

## Tests

```bash
npm test
```
