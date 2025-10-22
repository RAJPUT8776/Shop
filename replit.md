# Discord Products Marketplace

## Overview

This is a full-stack e-commerce marketplace for selling Discord-related digital products (Nitro subscriptions, promo links, decorations, VCCs, and accounts). The platform features a customer-facing storefront with shopping cart functionality and an admin dashboard for managing products, orders, and payment settings. The system uses UPI-based payment processing with manual confirmation workflow.

**Tech Stack:**
- Frontend: React + TypeScript with Vite
- Backend: Express.js
- Database: PostgreSQL via Neon serverless
- ORM: Drizzle
- UI: Shadcn/ui components with Tailwind CSS
- Email: Nodemailer (SMTP) for order confirmations

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Application Structure

**Monorepo Layout:**
- `client/` - React frontend application
- `server/` - Express backend API
- `shared/` - Shared TypeScript types and database schema
- Type-safe full-stack with path aliases (@, @shared)

**Design Philosophy:**
- E-commerce + SaaS dashboard hybrid approach
- Reference aesthetics: Shopify storefront, Stripe checkout, Linear/Notion admin
- Trust-focused design with clear conversion paths
- Purple-branded color scheme (Discord-aligned)

### Frontend Architecture

**Routing:** Wouter (lightweight React router)
- Public routes: Home, Checkout, Order Confirmation
- Protected admin routes: Dashboard, Products, Orders, Payment Settings
- Session-based authentication check for admin access

**State Management:**
- TanStack Query for server state and caching
- React Context for cart state (persisted to localStorage)
- Form state managed via React Hook Form with Zod validation

**UI Component System:**
- Shadcn/ui components (Radix UI primitives)
- Tailwind CSS with custom design tokens
- Theme support (light/dark mode)
- Typography: Inter (body) + Outfit (display headings)

**Key Features:**
- Shopping cart with real-time updates
- Product filtering by category
- Customer feedback/rating system
- Payment screenshot upload
- Responsive design

### Backend Architecture

**API Design:** RESTful Express server
- Session-based authentication (express-session with MemoryStore)
- Multer for file uploads (product images, payment screenshots, QR codes)
- CORS and security headers configured for production

**Authentication Flow:**
- Admin-only routes protected via `requireAdmin` middleware
- Session cookies with secure flags in production
- No public user authentication (customers checkout as guests)

**File Management:**
- Uploads stored in `uploads/` directory
- Image validation (JPEG, PNG, GIF, WebP only)
- 10MB file size limit

### Database Architecture

**ORM:** Drizzle with Neon serverless PostgreSQL
- Schema-first design with TypeScript types
- UUID primary keys
- Automatic timestamps (createdAt, updatedAt)

**Core Tables:**

1. **admins** - Admin user accounts
   - Bcrypt-hashed passwords
   - Username-based login

2. **products** - Product catalog
   - Categories: Discord Nitro, Promo Links, Decorations, VCC, Accounts
   - Stock tracking
   - Image URLs for product photos
   - Decimal pricing

3. **productCodes** - Digital product inventory
   - One-to-many with products
   - Tracks usage status and assignment to orders
   - Cascade deletion when product is removed

4. **orders** - Customer orders
   - Status workflow: pending → confirmed
   - Payment screenshot storage
   - Email and Discord username for delivery

5. **orderItems** - Line items for each order
   - Links orders to products with quantities and prices

6. **feedback** - Customer ratings and reviews
   - 1-5 star ratings
   - Optional comments
   - Linked to orders

7. **paymentSettings** - UPI payment configuration
   - Single row with UPI ID, QR code, and instructions
   - Updated via admin panel

**Data Flow:**
- Products created with stock count
- Product codes uploaded separately and linked to products
- Orders created in "pending" status with payment screenshot
- Admin confirms order → codes allocated → email sent → status "confirmed"
- Codes marked as used and linked to specific order

### External Dependencies

**Email Service:** Nodemailer (SMTP)
- Uses standard SMTP protocol for email delivery
- Configured via environment variables (SMTP_USER, SMTP_PASSWORD, SMTP_FROM_NAME)
- Supports Gmail, Outlook, and other SMTP providers
- Sends product codes to customers after order confirmation
- Free to use with personal email accounts (no domain required)

**Database:** Neon Serverless PostgreSQL
- WebSocket-based connection pooling
- Environment variable: DATABASE_URL

**File Storage:** Local filesystem
- Product images served statically
- Payment screenshots and QR codes stored in uploads/

**Payment Integration:** UPI (India)
- Manual verification workflow (no automated payment gateway)
- Admin uploads QR code and UPI ID
- Customers screenshot payment proof

**Infrastructure:**
- Replit deployment with connectors
- Session management via MemoryStore (in-memory, suitable for single-instance deployments)
- Vite for frontend build and dev server with HMR

### Key Workflows

**Customer Purchase Flow:**
1. Browse products → Add to cart
2. Checkout with email + Discord username
3. View UPI payment details + upload screenshot
4. Order created in "pending" status
5. Admin confirms payment
6. Product codes emailed to customer
7. Optional: Customer submits feedback

**Admin Management Flow:**
1. Login to admin panel
2. Create products with images and pricing
3. Upload product codes (CSV or manual entry)
4. Monitor pending orders with payment screenshots
5. Confirm orders (triggers email delivery)
6. Update payment settings (UPI ID, QR code)

**Code Allocation Logic:**
- System finds available (unused) codes for requested product
- Marks codes as used and links to order ID
- Prevents double-allocation of codes