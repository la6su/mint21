# QR Menu & Kitchen System (v2)

## Overview
A lightweight restaurant system built on WordPress:
- QR Menu (frontend for guests)
- Cart system (localStorage-based)
- Order creation via AJAX
- Kitchen dashboard (real-time-ready)
- Role-based access control

---

## Architecture

### Frontend (QR Menu)
- Built with YOOtheme Pro
- Products rendered as `.el-item`
- Each item MUST include:
```html
<div class="el-item" data-id="123">
```

### Cart (assets/js/cart.js)
- Stores data in `localStorage`
- Sends order via AJAX:
- Payload:
```json
[
  {
    "id": 123,
    "title": "Burger",
    "price": 500,
    "img": "...",
    "qty": 1
  }
]
```

### Backend (AJAX)

#### create_order
- File: `/inc/orders/ajax-create-order.php`
- Saves:
  - cart
  - table
  - status = new

#### get_orders_full
- File: `/inc/orders/ajax-get-orders.php`
- Returns normalized data
- Injects thumbnails via:
```php
get_the_post_thumbnail_url($product_id, 'kitchen-thumb');
```

#### update_order_status
- Updates order status: new → cooking → done

---

## Image Optimization

### Thumbnail size
Add in `functions.php`:
```php
add_image_size('kitchen-thumb', 160, 160, true);
```

### Important
- Product ID MUST be numeric
- Otherwise fallback → placeholder

---

## 🍳 Kitchen (Frontend page)

### Route
```
/kitchen
```

### Access
- Only logged-in users
- Capability: `access_kitchen`

### Layout
- 3 columns:
  - NEW
  - COOKING
  - DONE
- Built with UIkit Grid

---

## Roles

File: `/inc/auth/roles.php`

```php
add_role('kitchen_manager', 'Kitchen Manager', [
  'read' => true,
  'access_kitchen' => true,
]);
```

Admins also receive:
```php
$admin->add_cap('access_kitchen');
```

---

## Critical Fixes (IMPORTANT)

### 1. Correct Product ID

In `cart.js`:
```js
const root = btn.closest("[data-id]");
const id = Number(root?.dataset.id);
```

### 2. Validate ID

```js
if (!id || isNaN(id)) return;
```

### 3. Old Orders Cleanup
Old orders may contain:
```json
"id": "Burger name"
```

→ must be removed or ignored

---

## Performance

### Current
- Polling: every 3s

### Next step (recommended)
- SSE (Server-Sent Events) OR WebSocket
- Removes polling
- Real-time updates

---

## PWA (planned)

- Kitchen as installable app
- Push notifications
- Offline support

---

## Project Structure

```
/wp-content/themes/yootheme-mint/

inc/
  orders/
  auth/

assets/
  js/
    cart.js
    kitchen.js
  css/
    kitchen.css
    
kitchen-template.php
```

---

## Status

✔ Cart работает стабильно  
✔ Заказы создаются  
✔ Kitchen UI работает  
✔ Миниатюры работают  
✔ Роли и доступ настроены  

### TODO:
- SSE / WebSocket
- PWA push
- UX polish

---

## Author Notes

System designed for:
- fast deployment
- minimal dependencies
- scalability to real POS

---

