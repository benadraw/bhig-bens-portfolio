# 🦅 Naija Jersey Store

A full-stack e-commerce site for Nigerian national football (Super Eagles) jerseys — home, away, third, retro, goalkeeper and kids kits — with a customer storefront and an admin dashboard.

## Stack

- **Frontend:** plain HTML/CSS/JS (no build step) — `client/`
- **Backend:** Node.js, Express, MongoDB (Mongoose) — `server/`
- **Auth:** JWT + bcrypt password hashing
- **Styling:** custom CSS with light/dark theme support, no framework

## Project structure

```
national-jersey-store/
├── client/           Static frontend (served by Express, or open directly)
│   ├── index.html         Home page
│   ├── login.html         Login
│   ├── register.html      Sign up
│   ├── products.html      Full catalog with filters/search
│   ├── cart.html          Shopping cart
│   ├── checkout.html      Shipping + order placement
│   ├── admin.html         Admin dashboard (products + orders)
│   ├── css/style.css
│   ├── js/
│   │   ├── app.js         Shared header/footer/toast/jersey icon
│   │   ├── auth.js        Login/register logic, route guards
│   │   ├── cart.js        Cart storage + checkout submission
│   │   ├── products.js    Product fetching, grid, quick-view modal
│   │   └── darkmode.js    Theme toggle
│   └── images/jerseys/    (jerseys are drawn as inline SVG — no files needed)
│
├── server/
│   ├── config/db.js       MongoDB connection
│   ├── models/            User, Product, Order (Mongoose schemas)
│   ├── routes/             auth, product, order REST endpoints
│   ├── middleware/auth.js  JWT protect + adminOnly guards
│   ├── server.js           Express app entry point
│   ├── seed.js             Seeds sample products + an admin account
│   └── .env                Environment variables (edit before running)
│
├── package.json
└── README.md
```

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Edit `server/.env`:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/national-jersey-store
   JWT_SECRET=replace_with_a_long_random_string
   ```
   Use a local MongoDB instance or a free MongoDB Atlas cluster for `MONGO_URI`.

3. **Seed sample data** (creates 8 jerseys + an admin login)
   ```bash
   npm run seed
   ```
   This creates the admin account: `admin@naijajersey.com` / `admin123`

4. **Run the server**
   ```bash
   npm start
   ```
   or, with auto-reload during development:
   ```bash
   npm run dev
   ```

5. **Open the site**
   Visit `http://localhost:5000` — the Express server serves the `client/` folder directly, so there's nothing extra to configure.

## How it works

- **Products** are public (`GET /api/products`); creating, editing, and deleting them requires an admin JWT.
- **Cart** lives in `localStorage` on the browser (`njs_cart`), so it survives refreshes without needing a login.
- **Checkout** requires being logged in — the order is posted to `POST /api/orders` and tied to the logged-in user.
- **Admin dashboard** (`admin.html`) is only reachable by accounts with `role: "admin"`; it manages products and updates order status (pending → processing → shipped → delivered).
- **Dark mode** is toggled from the header and persisted in `localStorage` (`njs_theme`).
- Jersey artwork is generated as inline SVG (`renderJerseySVG` in `app.js`), so the store works out of the box with no image files — drop real photos into `client/images/jerseys/` and swap the `<img>` markup in `products.js` if you'd like real photography instead.

## API summary

| Method | Route                     | Access        | Description                     |
|--------|---------------------------|---------------|----------------------------------|
| POST   | /api/auth/register        | Public        | Create an account                |
| POST   | /api/auth/login           | Public        | Log in, returns a JWT            |
| GET    | /api/auth/me              | Logged in     | Current user profile             |
| GET    | /api/products             | Public        | List products (filter/search)    |
| GET    | /api/products/:id         | Public        | Single product                   |
| POST   | /api/products             | Admin         | Create product                   |
| PUT    | /api/products/:id         | Admin         | Update product                   |
| DELETE | /api/products/:id         | Admin         | Delete product                   |
| POST   | /api/orders                | Logged in     | Place an order                   |
| GET    | /api/orders/mine          | Logged in     | Your order history                |
| GET    | /api/orders                | Admin         | All orders                        |
| PUT    | /api/orders/:id/status    | Admin         | Update order status               |
