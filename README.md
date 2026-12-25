# Kartora — Modern Indian E-Commerce Storefront

**Kartora** is a responsive, frontend-only e-commerce web application built with **React**, **Vite**, **React Router DOM**, and **Context API**, styled with an **Amazon India + Flipkart** inspired commercial UI and priced entirely in **Indian Rupees (`₹` / INR)**.

All state—shopping cart, wishlist, catalog inventory, orders, and user sessions—persists seamlessly in `localStorage` with zero backend required.

---

## Features

### Storefront
- **Dual-Tier Navigation Header**: Deep obsidian header with brand logo, interactive **Indian Pincode Delivery Selector**, department-scoped **debounced live search** (450ms), account menu, wishlist badge, cart counter, and department sub-navigation bar.
- **Visual Merchandising Home Page**: Category thumbnail strip, festival hero carousel, bank offers & trust strip, 4-column **Quad Merchandising Cards**, **Deals of the Day** live countdown shelf, Best Sellers, promo banners, and Trending products.
- **Product Catalog (`/products`)**: 20 realistic mock products across 6 departments (`Electronics`, `Audio`, `Fashion`, `Home & Kitchen`, `Sports & Fitness`, `Watches & Bags`) with category filters, INR price slider (`₹1,000`–`₹1,20,000`) + quick budget pills, rating filter, flash-deals filter, sorting, active filter chips, and pagination.
- **Product Details (`/products/:id`)**: Sticky gallery with thumbnails, amber **`ADD TO CART`** and fiery orange **`BUY NOW`** actions, INR price + MRP + `% off` + **No Cost EMI**, available bank/coupon offers, interactive **6-digit Indian Pincode Delivery Checker**, specifications table, and customer reviews with live submission.
- **Shopping Cart & Checkout (`/cart`)**: Quantity controls, item removal, promo codes (`FESTIVE10`, `KARTORA20`, `WELCOME500`), Flipkart-style **Price Details** breakdown (`FREE` delivery above `₹499`, else `₹49`), green savings banner, and checkout modal supporting **UPI (GPay / PhonePe)**, **Credit / Debit Card**, and **Cash on Delivery (COD)**.
- **Wishlist (`/wishlist`)**: Persistent saved items with one-click **Move to Cart**.
- **Account & Order History (`/login`, `/register`, `/profile`)**: Full form validation, password visibility toggle, password strength indicator, editable profile details, and order history with line items and statuses.
- **Seller Admin Dashboard (`/admin`)**: Role-protected portal featuring KPI metrics (`Total Products`, `Total Orders`, `Total Customers`, `Total Revenue`), proportional category distribution bar chart, full **Add / Edit / Delete** product inventory CRUD, and order status management.

---

## Architecture

### System & Data Flow

```mermaid
flowchart TD
    Main["main.jsx"] --> App["App.jsx (BrowserRouter)"]
    App --> Toast["ToastProvider"]
    Toast --> Auth["AuthProvider (localStorage)"]
    Auth --> Prod["ProductProvider (localStorage)"]
    Prod --> Cart["CartProvider (localStorage)"]
    Cart --> Wish["WishlistProvider (localStorage)"]
    Wish --> Routes["AppRoutes (React.lazy + Suspense)"]

    Routes --> Public["MainLayout (useThrottle 250ms)"]
    Public --> Home["HomePage"]
    Public --> Catalog["ProductsPage (useDebounce 450ms)"]
    Public --> Details["ProductDetailsPage"]
    Public --> CartPage["CartPage"]
    Public --> WishPage["WishlistPage"]
    Public --> Login["LoginPage / RegisterPage"]
    Public --> ProfileGuard["ProtectedRoute (Auth Check)"]
    ProfileGuard --> Profile["ProfilePage"]

    Routes --> AdminGuard["AdminRoute (Auth + Role Check)"]
    AdminGuard --> Admin["AdminDashboardPage"]
```

### Folder Structure

```text
ecommerce/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── components/
    │   ├── common/          # Button, Modal, StarRating, SkeletonCard, ToastContainer, BackToTop, EmptyState, LoadingScreen
    │   ├── layout/          # Navbar (debounced search + pincode modal), Footer, ScrollProgress
    │   └── product/         # ProductCard (React.memo), ProductGrid (useCallback), FlashDealBanner
    ├── context/
    │   ├── AuthContext.jsx      # Authentication state + Customer/Admin roles + localStorage
    │   ├── CartContext.jsx      # Cart items, coupons, memoized INR totals + localStorage
    │   ├── ProductContext.jsx   # Product catalog CRUD, reviews, orders + localStorage
    │   ├── WishlistContext.jsx  # Persistent wishlist IDs + localStorage
    │   └── ToastContext.jsx     # Global toast notification queue
    ├── data/
    │   ├── categories.js        # Department metadata & hero carousel slides
    │   ├── products.js          # 20 INR-priced mock products with specs, galleries & reviews
    │   └── mockOrders.js        # Seeded Indian customer orders
    ├── hooks/
    │   ├── useDebounce.js       # Delays value updates & cancels pending timers
    │   ├── useThrottle.js       # Rate-limits scroll callbacks & tracks scroll progress
    │   ├── useAuth.js
    │   ├── useCart.js
    │   ├── useWishlist.js
    │   ├── useProducts.js
    │   └── useToast.js
    ├── layouts/
    │   ├── MainLayout.jsx       # Storefront shell with throttled scroll UI
    │   └── AdminLayout.jsx      # Seller console sidebar shell
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── ProductsPage.jsx
    │   ├── ProductDetailsPage.jsx
    │   ├── CartPage.jsx
    │   ├── WishlistPage.jsx
    │   ├── LoginPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── ProfilePage.jsx
    │   ├── AdminDashboardPage.jsx
    │   └── NotFoundPage.jsx
    ├── routes/
    │   ├── AppRoutes.jsx        # Lazy-loaded routes with Suspense fallback
    │   ├── ProtectedRoute.jsx   # Requires authenticated session
    │   └── AdminRoute.jsx       # Requires authenticated Admin role
    ├── styles/
    │   └── index.css            # Kartora design tokens & responsive stylesheet
    ├── utils/
    │   ├── debounce.js          # Reusable debounce utility with .cancel()
    │   ├── throttle.js          # Reusable throttle utility (leading + trailing + .cancel())
    │   ├── formatters.js        # en-IN INR formatter, EMI calc, dates, SVG fallback generator
    │   └── validators.js        # Email, password strength & product form validators
    ├── App.jsx
    └── main.jsx
```

---

## How It Works Under the Hood

Rather than isolating technical concepts in separate demo pages, every frontend pattern is wired directly into the live shopping experience:

| Concept | Where It Lives | How It Works |
| --- | --- | --- |
| **React Reconciliation & Performance** | `ProductCard.jsx`, `ProductGrid.jsx`, `ProductsPage.jsx`, `CartContext.jsx` | Uses stable unique `key={product.id}` keys, `React.memo` on `ProductCard`, `useCallback` for cart/wishlist handlers, and `useMemo` for filtering, sorting, cart totals, and admin analytics. |
| **Debouncing (450ms)** | `src/utils/debounce.js`, `src/hooks/useDebounce.js`, `Navbar.jsx`, `ProductsPage.jsx` | Cancels pending timers on every keystroke and runs catalog search/filtering only after the user pauses typing for 450ms. |
| **Throttling (250ms)** | `src/utils/throttle.js`, `src/hooks/useThrottle.js`, `MainLayout.jsx` | Limits scroll event execution to once every 250ms (leading + trailing) to drive the top scroll progress bar, sticky header shadow, and Back-to-Top button visibility. |
| **Authentication** | `AuthContext.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `ProtectedRoute.jsx` | Verifies *who the user is* against client-side mock accounts persisted in `localStorage` and redirects guests away from `/profile`. |
| **Authorization (RBAC)** | `AuthContext.jsx`, `AdminRoute.jsx`, `AdminDashboardPage.jsx` | Controls *what the user can access* by enforcing `customer` vs `admin` roles; customers attempting to visit `/admin` are redirected home with an error toast. |
| **State Management** | `src/context/*` | Dedicated React Contexts keep Header badges, Product cards, Cart summary, Wishlist, and Admin inventory synchronized with zero prop drilling. |
| **Lazy Loading** | `src/routes/AppRoutes.jsx` | Every page component is dynamically imported via `React.lazy()` and wrapped in `<Suspense>`, producing split Vite build chunks. |
| **Resilience & UX** | `formatters.js`, `SkeletonCard.jsx`, `ToastContainer.jsx` | Skeleton shimmer loaders during hydration, inline SVG fallback images on `onError` so images never break, and clear validation/empty/error states. |

---

## Demo Accounts & Coupons

> **Note:** Authentication and checkout are simulated entirely on the client side using `localStorage` (no backend server or real payments).

### Demo Credentials
| Role | Email | Password | Access |
| --- | --- | --- | --- |
| **Customer** | `customer@kartora.in` | `Customer@123` | Storefront, Cart, Wishlist, `/profile` |
| **Admin** | `admin@kartora.in` | `Admin@123` | Everything above + `/admin` Seller Console |

### Coupon Codes
| Code | Discount | Minimum Order |
| --- | --- | --- |
| `FESTIVE10` | 10% off subtotal | None |
| `KARTORA20` | 20% off subtotal | `₹5,000` |
| `WELCOME500` | Flat `₹500` off | `₹2,500` |

---

## Tech Stack
- **React 18** (Hooks, `React.memo`, `useMemo`, `useCallback`, `React.lazy`, `Suspense`)
- **Vite 6**
- **React Router DOM 6**
- **Lucide React**
- **Vanilla CSS3** (Custom properties, CSS Grid, Flexbox, responsive breakpoints)
- **Web Storage API (`localStorage`)**

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

---

## License

Built for educational and portfolio demonstration purposes.
