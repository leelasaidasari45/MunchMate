# 📊 MunchMate — Phase 9: Restaurant Dashboard Explained

> **Phase 9 Focus:** The complete Restaurant Partner experience — from onboarding and restaurant profile setup to real-time kitchen order management, menu CRUD, table layout configuration, order history archives, and analytics.

---

## 🧭 Restaurant Owner Architecture & Navigation Flow

```mermaid
flowchart TD
    A["Partner Landing (/restaurant-partner)"] -->|"Register Owner"| B["Owner Register (/restaurant/register)"]
    B -->|"New Account"| C["Restaurant Setup (/restaurant/setup)"]
    C -->|"Upload Info, Images & Timings"| D["Dashboard Overview (/dashboard)"]
    
    subgraph Dashboard Shell [Dark Navy Sidebar Navigation]
        D["📊 Overview (/dashboard)"]
        E["📋 Live Orders (/dashboard/orders)"]
        F["📜 Order History (/dashboard/history)"]
        G["🍲 Menu Items (/dashboard/menu)"]
        H["🪑 Tables (/dashboard/tables)"]
        I["⚙️ Restaurant Profile (/dashboard/profile)"]
    end

    E <-->|"Real-Time Socket.IO (new-order, order-updated)"| K["Express + Socket.IO Server"]
    G -->|"Cloudinary Image Upload & Menu CRUD"| L["MongoDB Menus Collection"]
    H -->|"Table Capacity & Active Status"| M["MongoDB Tables Collection"]
    E -->|"Status Advance (Preparing ➔ Ready ➔ Completed)"| N["Order Status API"]
```

---

## 📁 Files Created & Updated in Phase 9

| File | Purpose | Backend Endpoints Connected |
|---|---|---|
| [`DashboardLayout.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/components/restaurant/DashboardLayout.jsx) | Global dashboard wrapper: dark navy sidebar, navigation links, live Open/Closed toggle, owner details, logout, and real-time Socket.IO order notification banner | `GET /api/restaurants/owner/my-restaurant`, `PUT /api/restaurants/:id/availability`, Socket.IO room `restaurant-${id}` |
| [`RestaurantLanding.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/RestaurantLanding.jsx) | High-converting B2B landing page highlighting 50% advance guarantees, paced kitchen cooking, table turnover benefits, and registration CTA | Links to `/restaurant/register` and `/restaurant/login` |
| [`RestaurantSetup.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/RestaurantSetup.jsx) | Onboarding wizard for newly registered owners to configure restaurant name, cuisines, timings, prep speed, operating days, and banner image | `POST /api/restaurants/setup` (multipart/form-data) |
| [`Dashboard.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/Dashboard.jsx) | Main command center: 4 KPI metric cards (Today's Orders, Today's Advance Revenue, Weekly Revenue, Kitchen Speed) + Live active orders queue table with one-click status buttons | `GET /api/orders/restaurant/:id/analytics`, `GET /api/orders/restaurant/:id`, `PUT /api/orders/:id/status`, `PUT /api/orders/:id/no-show` |
| [`OrderManagement.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/OrderManagement.jsx) | Dedicated kitchen display console: tabs for All Active, Scheduled, Preparing, and Ready orders with preparation countdowns, guest counts, and status advancement | `GET /api/orders/restaurant/:id`, `PUT /api/orders/:id/status`, `PUT /api/orders/:id/no-show` |
| [`MenuManagement.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/MenuManagement.jsx) | Menu editor: category filtering, dish search, instant availability toggle, and modal for adding/editing dishes with Cloudinary image upload | `GET /api/menu/:restaurantId`, `POST /api/menu/:restaurantId`, `PUT /api/menu/:id`, `DELETE /api/menu/:id`, `PUT /api/menu/:id/toggle` |
| [`TableManagement.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/TableManagement.jsx) | Visual table floor layout: table cards with capacity, active/disabled status toggle, and modal for creating or updating tables | `GET /api/tables/:restaurantId`, `POST /api/tables/:restaurantId`, `PUT /api/tables/:id`, `DELETE /api/tables/:id` |
| [`OrdersHistory.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/OrdersHistory.jsx) | Searchable archive of past completed, cancelled, and no-show orders with modal breakdown of dishes and payment details | `GET /api/orders/restaurant/:restaurantId` |
| [`RestaurantProfile.jsx`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/pages/restaurant/RestaurantProfile.jsx) | Profile management: update restaurant name, description, address, city, opening/closing hours, kitchen prep duration, and cover banner | `PUT /api/restaurants/:id` (multipart/form-data) |

### Stylesheets (`frontend/src/styles/`)
- [`RestaurantDashboard.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/RestaurantDashboard.css): Complete styling for the dark navy dashboard sidebar, top header, KPI cards, tables, modal dialogs, and responsive mobile drawers.
- [`RestaurantLanding.css`](file:///c:/Users/dasar/Desktop/Munch-Mate/frontend/src/styles/RestaurantLanding.css): Styles for the partner landing hero, statistics highlight bar, and benefits grid.

---

## 🔍 Detailed Walkthrough of Key Features

### 1. Unified Dashboard Shell (`DashboardLayout.jsx`)
- Automatically validates that the logged-in owner has completed their initial restaurant profile via `getMyRestaurant()`. If setup is incomplete, smoothly redirects to `/restaurant/setup`.
- **Open / Closed Store Switch:** Directly calls `toggleRestaurantAvailability(id)`. Customers immediately see the updated status on the public restaurant listing.
- **Socket.IO Room Join:** Executes `socket.emit('join-restaurant', restaurant._id)` on mount and displays a notification banner whenever a customer places a new pre-order.

### 2. Live Order Progression (`Dashboard.jsx` & `OrderManagement.jsx`)
The restaurant can transition an order through its natural lifecycle:
$$\text{Scheduled} \xrightarrow{\text{Start Prep}} \text{Preparing} \xrightarrow{\text{Mark Ready}} \text{Ready} \xrightarrow{\text{Complete}} \text{Completed}$$

- **Scheduled:** The reservation and table are held, and 50% advance has been paid.
- **Preparing:** The chef begins cooking dishes. Customers' live order page updates instantly over WebSocket.
- **Ready:** Food is plated and waiting for diner arrival at their reserved table.
- **Completed:** The customer has dined in and settled the remaining 50% bill.
- **No-Show:** If the diner fails to arrive, the owner can mark the booking as a no-show.

### 3. Food Menu & Image Uploads (`MenuManagement.jsx`)
- Supports **multipart/form-data** uploads to send photos directly to Cloudinary via the backend middleware.
- Owners can instantly mark any dish as **Sold Out** without deleting it using `toggleMenuItemAvailability()`.

### 4. Table Capacity & Overlap Management (`TableManagement.jsx`)
- Each dining table has a label (e.g. `Table #4`, `Rooftop-1`) and a seating capacity ($2, 4, 6, 8, \dots$).
- The backend's reservation engine references these tables to prevent double bookings during overlapping time slots.

---

## 🚀 How to Test Phase 9 Locally

1. Open `http://localhost:5173/restaurant-partner`.
2. Click **"Register Your Restaurant"** to create an owner account (e.g. `owner@munchmate.com`).
3. You will be redirected to `/restaurant/setup`. Fill in your restaurant name, cuisines, timings, and prep duration.
4. Upon submission, you will enter the **Restaurant Dashboard** (`/dashboard`).
5. Go to **Menu Items** (`/dashboard/menu`) and add 2–3 dishes.
6. Go to **Tables** (`/dashboard/tables`) and add Table #1 (2 seats) and Table #2 (4 seats).
7. In another browser tab/incognito window, login as a customer, browse your new restaurant, pre-order dishes, and select a table.
8. Watch your Restaurant Dashboard update live with the new order! Click **"Start Prep"** and see the status update in real time!

