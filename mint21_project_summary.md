# Mint21 QR Menu System — Project Summary

_Last updated: 2026-04-15 22:05_

---

## 📌 Overview

This project is a QR-based restaurant menu system with:

- Dynamic menu (WordPress + YOOtheme Pro)
- Custom cart (JS + localStorage)
- Order submission via AJAX
- Kitchen display system (separate)
- Fully custom filtering UI (replacing UIkit filter)

---

## ⚙️ Key Architecture Decisions

### ❌ Removed
- UIkit `uk-filter` logic (caused conflicts, unstable behavior)

### ✅ Implemented
- Fully custom filtering system:
  - Parent categories (Food / Drinks)
  - Child categories (dynamic UI)
  - Manual DOM filtering

---

## 🧠 Filtering System (Final)

### Structure

- `data-tag` → category (from YOOtheme)
- `data-parent` → manually assigned

### Logic

1. Parent menu (Food / Drinks)
2. Child menu (generated dynamically)
3. Grid filtering via JS:
   - match parent
   - match category

---

## 🧩 Categories Map

```js
const categories = {
  food: [
    "Бургеры",
    "Пицца",
    "Супы",
    "Закуски-и-салаты",
    "Основные-блюда"
  ],
  drink: [
    "Кофе",
    "Лимонады",
    "Фреши",
    "Молочные-коктейли"
  ]
};
```

---

## 🛒 Cart System

### Features

- Add/remove items
- Quantity control
- LocalStorage persistence
- Badge counter
- Order submission

### Storage Keys

- `cart`
- `table`
- `last_order`

---

## 📦 Order Flow

1. User scans QR (`?table=XX`)
2. Adds items to cart
3. Submits order
4. Data sent via AJAX
5. Cart cleared
6. Last order stored (TTL: 30 min)

---

## 🧱 UI Components

### Menu
- Custom filter UI (no UIkit dependency)

### Cart
- Modal (replaced offcanvas)
- Image previews
- Quantity controls

### Last Order
- Separate view
- Reload / new order button

---

## 🧪 Known Issues (Resolved)

- ❌ UIkit filter conflicts
- ❌ `filter.filter is not a function`
- ❌ Parent-child desync
- ❌ Dynamic grid limitations

---

## 🚀 Next Improvements

- Sticky category navigation
- Scroll-to-category
- URL state (`?category=`)
- PWA + push notifications
- Kitchen real-time updates (WebSocket)

---

## 📁 Stack

- WordPress
- YOOtheme Pro
- UIkit (partial use)
- Vanilla JS
- LocalStorage
- AJAX (admin-ajax.php)

---

## 💡 Philosophy

- Avoid hidden framework logic
- Prefer explicit control
- Keep UI predictable
- Build like SaaS product, not template

---

## ✅ Status

✔ Stable  
✔ Production-ready  
✔ Scalable  
