# QR Menu System (WordPress)

## 📌 Overview
Лёгкая система QR-меню для ресторана без WooCommerce.

Позволяет:
- оформлять заказ без регистрации
- автоматически привязывать заказ к столу
- отправлять заказ на кухню в realtime
- управлять заказами через Kitchen Screen

---

## ⚙️ Tech Stack
- WordPress (custom theme)
- YOOtheme Pro — UI / layout
- ACF — данные блюд
- Vanilla JS — cart + kitchen logic
- AJAX (admin-ajax.php) — API
- localStorage — хранение корзины

---

## 🔁 Data Flow
[QR Scan] → /?table=5 → Menu → Cart → AJAX → Orders → Kitchen

---

## 📦 Backend Architecture

### 🧾 Custom Post Type
post_type: orders

### 🧬 Meta Fields
- cart (array)
- table (string)
- status (new / cooking / done)
- total (float)
- created_at (timestamp)

---

## 🔌 AJAX Endpoints

### create_order
POST admin-ajax.php

### get_orders_full
Возвращает список заказов

### mark_order_done
Меняет статус заказа

---

## 🧠 Frontend

### Cart
- localStorage["cart"]

Функции:
- getCart()
- saveCart()
- addToCart()
- changeQty()
- getTotal()
- renderCart()

---

### Table Logic
Приоритет:
1. URL
2. localStorage
3. fallback

---

### Kitchen Screen
/wp-admin/admin.php?page=kitchen

- polling (3s)
- FIFO
- realtime

---

## 🎨 Kitchen UX

### Реализовано
- realtime
- уведомления
- карточки

### Planned
- таймер
- цвета приоритета
- click → done
- grouping

---

## 📁 Structure

/wp-content/themes/your-child-theme/

inc/
orders/
kitchen/

assets/
js/
css/

---

## ⚡ Performance
WP Fastest Cache

Исключения:
- admin-ajax
- /wp-admin/
- table param

---

## 📱 PWA (Planned)
- manifest
- service worker

---

## 🚀 Roadmap
1. Kitchen UX
2. Table UX
3. PWA
4. Push
5. Scaling

---

## 🧠 Core Idea
Kitchen = main UI
Cart = speed
Push = fallback
