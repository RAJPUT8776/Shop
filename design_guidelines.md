# Design Guidelines: Discord Products Marketplace

## Design Approach

**Selected Approach:** Reference-Based (E-commerce + SaaS Dashboard Hybrid)
- **Primary References:** Shopify storefront aesthetics, Stripe checkout flow clarity, Linear/Notion admin dashboard efficiency
- **Justification:** E-commerce platform requiring high trust, visual product showcase, and sophisticated admin tooling
- **Key Principles:** Trust through polish, clear conversion paths, seamless UPI payment flow, powerful admin experience

## Core Design Elements

### A. Color Palette

**Brand & Primary Colors:**
- **Discord Brand Purple (Primary):** 235 85% 65% - Used for CTAs, active states, brand moments
- **Deep Purple (Dark):** 235 60% 25% - Headers, navigation, admin sidebar background
- **Soft Purple (Light):** 235 70% 95% - Subtle backgrounds, cards on light mode

**Functional Colors:**
- **Success (Payment Confirmed):** 142 70% 45%
- **Warning (Low Stock):** 38 95% 55%
- **Accent (Rupee/Pricing):** 160 85% 45% - Teal green for trust and money

**Dark Mode (Primary):**
- Background: 240 15% 8%
- Card/Surface: 240 10% 12%
- Borders: 240 8% 18%

**Light Mode:**
- Background: 0 0% 98%
- Card/Surface: 0 0% 100%
- Borders: 240 10% 90%

### B. Typography

**Font Families:**
- **Primary:** Inter (400, 500, 600, 700) - Body text, UI elements, admin dashboard
- **Display:** Outfit (600, 700) - Hero headlines, product names, section headers

**Type Scale:**
- Hero: text-5xl md:text-6xl font-bold (Outfit)
- Section Headers: text-3xl md:text-4xl font-semibold
- Product Names: text-xl font-semibold
- Body: text-base leading-relaxed
- Price Display: text-2xl font-bold (monospace for rupee symbol ₹)
- Admin Labels: text-sm font-medium uppercase tracking-wide

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Card gaps: gap-6 to gap-8
- Container max-width: max-w-7xl

**Grid Systems:**
- Product Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6
- Admin Dashboard: Sidebar (w-64) + Main Content (flex-1)
- Checkout: Two-column on desktop (payment info | order summary)

### D. Component Library

**Navigation:**
- Sticky header with backdrop blur (backdrop-blur-lg bg-purple-950/80)
- Logo + Categories + Cart Icon (with badge count) + Admin Login
- Mobile: Hamburger menu with slide-out drawer

**Product Cards:**
- White/dark card with subtle shadow and border
- Product image (aspect-ratio-square, object-cover)
- Stock badge (top-right corner: green for in-stock, red for low/out)
- Product name, category tag, price in large ₹ display
- "Add to Cart" button (full-width, primary purple)
- Quantity selector (- [input] + buttons) when expanded
- Hover: Lift effect (translate-y-[-4px], shadow-lg transition)

**Shopping Cart (Slide-over):**
- Right-side drawer with backdrop
- Cart items with thumbnail, name, quantity controls, remove button
- Subtotal display with large ₹ typography
- "Proceed to Checkout" CTA (sticky bottom)

**Checkout Flow:**
- Step indicator (1. Details → 2. Payment → 3. Confirmation)
- Form inputs: Floating labels, focus rings in purple
- UPI Payment Section:
  - Large QR code display (centered, with border)
  - UPI ID (copy button with icon)
  - Screenshot upload: Drag-and-drop zone with preview
  - Submit Order button (disabled until screenshot uploaded)

**Order Confirmation:**
- Success checkmark animation (scale + fade in)
- Order details summary card
- Feedback form: Star rating + textarea
- "View More Products" CTA

**Feedback Display:**
- Card-based testimonials grid (2-3 columns)
- Star ratings, customer Discord username, date, comment
- Avatar placeholders (Discord logo or colored circles)

**Admin Dashboard:**
- **Sidebar Navigation:** Dark purple background, white icons + text, hover states
  - Dashboard, Products, Orders, Payments, Settings
- **Product Management Table:**
  - Sortable columns (Name, Category, Price, Stock, Actions)
  - Inline edit/delete actions
  - "Add Product" modal with image upload, rich form
  - Bulk code upload textarea (one code per line)
- **Order Management:**
  - Order cards with payment screenshot preview (lightbox on click)
  - Email/Discord info, timestamp, status badge
  - "Confirm & Send" action button (triggers email delivery)
- **Payment Settings:**
  - UPI ID input field
  - QR code upload (preview shown)
  - Save changes button

### E. Interactions & Animations

**Sparingly Used:**
- Product card hover: Subtle lift (150ms ease-out)
- Cart slide-in/out: Transform X animation (300ms)
- Success confirmation: Scale + fade checkmark (500ms)
- Loading states: Subtle pulse on skeleton screens
- Admin table actions: Smooth opacity transitions

**NO excessive parallax, scroll-driven animations, or decorative motion**

## Images

**Hero Section:**
- Full-width hero banner (h-[500px]) with gradient overlay (purple to dark)
- Background: Stylized Discord-themed illustration or abstract gaming visuals
- Foreground: "Premium Discord Products at Your Fingertips" headline + "Browse Categories" CTA

**Product Images:**
- Each product requires square image (400x400px minimum)
- Discord Nitro: Nitro logo with glow effect
- Decorations: Avatar decoration examples
- VCC: Credit card mockup with Discord branding
- Accounts: Discord profile screenshot

**Admin Dashboard:**
- Empty states: Friendly illustrations for "No orders yet", "Add your first product"
- Payment QR: User-uploaded QR code image displayed large and clear

**Feedback Section:**
- Customer avatars: Placeholder Discord logo or colored initials circles (no real photos needed)

## Layout Specifics

**Landing Page Sections:**
1. Hero (with image background)
2. Featured Products (4-product horizontal scroll/grid)
3. All Categories (tabs or filter chips)
4. Product Grid (paginated or infinite scroll)
5. Customer Feedback (2-3 column testimonials)
6. Footer (Quick links, Contact, Social, Payment methods)

**Multi-Column Strategy:**
- Product grid: 4 columns desktop, 2 tablet, 1 mobile
- Feedback: 3 columns desktop, 2 tablet, 1 mobile
- Checkout: 2 columns desktop (form | summary), stacked mobile
- Admin products table: Full-width with horizontal scroll on mobile

**Trust Elements:**
- Payment security badge in footer
- "Trusted by X customers" counter near hero
- Order count/success stats on homepage
- SSL/secure payment mentions

## Design Distinctions

- **No generic purple-blue gradients** - Use Discord's specific purple with teal accents
- **Indian Market Optimized:** Large ₹ symbol, UPI prominent, Hindi/English toggle option placeholder
- **Gaming Aesthetic:** Subtle tech/gaming patterns in backgrounds, not overdone
- **Admin Power User Focus:** Keyboard shortcuts hints, bulk actions, efficient workflows

This design creates a trustworthy, modern e-commerce experience tailored for Discord product sales with seamless UPI integration and a powerful admin dashboard.