# 🍽️ MunchMate — Phase 8: Customer Pages Explained

> **Phase 8 Focus:** Full Customer Experience — all 11 customer-facing pages created, styled, and deeply connected with the Node.js/Express backend, MongoDB database, and Socket.IO real-time server.

---

## 🧭 Complete Customer Journey Architecture

```mermaid
flowchart TD
    A["Landing Page (/)"] -->|"Browse Restaurants"| B["Home Page (/home)"]
    B -->|"Filter by Cuisine/City & Click Restaurant"| C["Restaurant Details (/restaurant/:id)"]
    C -->|"Add Dishes (+ / -)"| D["Cart Context (localStorage)"]
    C -->|"View Cart & Book Table"| E["Cart Page (/cart)"]
    E -->|"Proceed to Table Booking"| F["Booking Page (/booking)"]
    F -->|"Select Date, Time, Guests & Pick Table"| G["Create Order API (POST /api/orders)"]
    G -->|"Returns orderId"| H["Payment Page (/payment?orderId=...)"]
    H -->|"Pay 50% Advance Online"| I["Process Payment API (POST /api/orders/:id/payment)"]
    I -->|"Clears Cart & Redirects"| J["Live Order Status (/order/:id)"]
    J <-->|"Real-Time Socket.IO (order-status-updated)"| K["Express + Socket.IO Server"]
    L["Profile Page (/profile)"] -->|"View Past & Active Orders"| J
    L -->|"Edit Name & Mobile / Change Password"| M["Auth APIs (PUT /update-profile, /change-password)"]
    N["About Page (/about)"] -->|"Explore Mission & Perks"| B
    O["Contact Page (/contact)"] -->|"Submit Message"| P["Contact API (POST /api/contact)"]
```

---

## 📁 Files Created & Updated in Phase 8

### Pages (`frontend/src/pages/customer/`)
| File | Purpose | Backend Connection |
|---|---|---|
| [`LandingPage.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/LandingPage.jsx) | High-converting hero banner, "How it Works" 3-step guide, popular cuisine shortcuts, and restaurant partner CTA | Links to `/home` with query parameters |
| [`Home.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/Home.jsx) | Dynamic restaurant discovery with name search, city filter, cuisine tags, and grid of restaurant cards | `GET /api/restaurants` with search & query parameters |
| [`RestaurantDetails.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/RestaurantDetails.jsx) | Restaurant hero cover, timings, category tabs, veg-only toggle, food item cards with cart quantity controls, and floating cart drawer | `GET /api/restaurants/:id`, `GET /api/menu/:restaurantId` |
| [`Cart.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/Cart.jsx) | Cart list, quantity manipulation, 5% GST tax calculation, and 50% advance payment breakdown | `CartContext` |
| [`Booking.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/Booking.jsx) | Date picker, arrival time picker, party size, live table availability checker, special requests, and order creation | `GET /api/tables/:id/available`, `POST /api/orders` |
| [`Payment.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/Payment.jsx) | 50% advance dummy payment gateway simulator (UPI, Card, Net Banking) with payment processing delay & animation | `GET /api/orders/:id`, `POST /api/orders/:id/payment` |
| [`OrderStatus.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/OrderStatus.jsx) | Live order tracking stepper (Confirmed → Scheduled → Preparing → Ready → Completed), live Socket.IO events, prep time countdown, and cancellation | `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, Socket.IO room `order-${id}` |
| [`Profile.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/Profile.jsx) | Order history card list with live status badges, profile update form (name, mobile), and password change form | `GET /api/orders/my-orders`, `PUT /api/auth/update-profile`, `PUT /api/auth/change-password` |
| [`About.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/About.jsx) | MunchMate mission, Traditional vs MunchMate comparison, and core pillars | Static informative |
| [`Contact.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/customer/Contact.jsx) | Customer contact form, headquarters info, partner inquiry box, and interactive FAQ accordion | `POST /api/contact` |

### Stylesheets (`frontend/src/styles/`)
- [`LandingPage.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/LandingPage.css)
- [`Home.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/Home.css)
- [`RestaurantDetails.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/RestaurantDetails.css)
- [`Cart.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/Cart.css)
- [`Booking.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/Booking.css)
- [`Payment.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/Payment.css)
- [`OrderStatus.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/OrderStatus.css)
- [`Profile.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/Profile.css)
- [`AboutContact.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/AboutContact.css)

### State & API Services Updated
- [`frontend/src/services/api.js`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/services/api.js): Added `updateProfile` and `changePassword` bindings.
- [`frontend/src/context/AuthContext.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/context/AuthContext.jsx): Exposed `updateUserData` to update local user state upon profile edit.

---

## 🔍 Detailed Walkthrough of Key Features

### 1. Restaurant Discovery & Filtering (`Home.jsx`)
- **Backend call:** `getAllRestaurants({ search, city, cuisine })`
- **Dynamic search:** Typing in the search bar or city input filters restaurants on the fly.
- **Cuisine Pills:** Clicking "Biryani", "North Indian", "Italian", etc. updates the URL query params (`?cuisine=Biryani`) and fetches matching restaurants immediately.

### 2. Interactive Menu & Floating Cart (`RestaurantDetails.jsx`)
- **Category Tabs:** Filter dishes by "Starters", "Main Course", "Breads", "Desserts", "Beverages".
- **Dietary Filter:** Instant "Veg Only" toggle switch.
- **Cart Context Sync:** Adding dishes updates quantities in real time.
- **Floating Cart Bar:** Appears at the bottom as soon as at least 1 item is added, showing total item count, total price, and a direct button to proceed to Table Booking.

### 3. Smart Table Booking (`Booking.jsx`)
- **Input Parameters:** Date, Arrival Time, and Guest Count.
- **Live Overlap Prevention:** Automatically requests `getAvailableTables(restaurantId, { bookingDate, arrivalTime, guestCount })`.
- **Table Selection:** Visual table cards displaying Table Number, Capacity, and selection status. Prevents submitting without a valid, unbooked table.
- **Order Creation:** Dispatches `POST /api/orders` with cart items, date, arrival time, and table ID, creating an order with status `Confirmed` and returning `orderId`.

### 4. 50% Advance Payment Simulation (`Payment.jsx`)
- **Formula:**
  $$\text{Total Amount} = \text{Subtotal} + 5\% \text{ GST}$$
  $$\text{Advance Payable} = \text{Total Amount} \times 50\%$$
- **Payment Options:** Interactive UPI, Credit/Debit Card, and Net Banking forms.
- **Payment API:** Calls `processPayment(orderId, { paymentMethod })` which sets `advancePaymentStatus = 'Paid'` and status to `'Scheduled'`.
- **Cart Cleanup:** Automatically clears the customer's cart so they can start fresh for future orders.

### 5. Real-Time Order Tracking (`OrderStatus.jsx`)
- **Socket.IO Subscription:**
  ```javascript
  socket.auth = { token };
  socket.connect();
  socket.emit('join-order', orderId);
  socket.on('order-status-updated', (data) => {
    // updates live state without refreshing page
  });
  ```
- **Timeline Stepper:** Visually steps through `Confirmed` ➔ `Scheduled` ➔ `Preparing` ➔ `Ready` ➔ `Completed`.
- **Order Cancellation:** Allows customers to cancel their reservation prior to the kitchen starting prep.

### 6. Customer Profile & Order History (`Profile.jsx`)
- **Orders Tab:** Lists all previous orders with date, arrival time, table number, status badges, and quick link to the live tracker.
- **Settings Tab:** Edit full name and mobile number, or update password securely.

---

## 🚀 How to Test Phase 8 Locally

1. Open your browser at `http://localhost:5173`.
2. **Landing Page:** Explore features and click **"Browse Restaurants"**.
3. **Home Page:** Filter by cuisine or search by restaurant name. Click on a restaurant card.
4. **Restaurant Details:** Add food items to your cart using the `+ Add` button.
5. **Cart:** Click the bottom floating bar or top navbar cart icon. Verify items and price breakdown.
6. **Booking:** Click **"Proceed to Table Booking"**. Pick an arrival time and select an available table.
7. **Payment:** Click **"Proceed to Payment"**. Select UPI or Card, and click **"Pay & Confirm Booking"**.
8. **Live Tracker:** Watch the order status move to `Scheduled`, inspect the arrival time details, and test real-time tracking!
9. **Profile:** Visit **My Profile** from the navbar to see your order history and manage your account.

