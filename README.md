# QR Menu System (WordPress)

## Описание
Система QR-меню для ресторана без WooCommerce.

- Заказ без регистрации
- Привязка к столу (?table=5)
- Kitchen screen (realtime)
- LocalStorage корзина

---

## Архитектура

### Backend (PHP)
- CPT: orders
- AJAX:
  - create_order
  - get_orders_full
- Meta:
  - cart
  - table
  - status
  - total

### Frontend

#### Cart
- localStorage
- Offcanvas UI (UIkit)

#### Kitchen Screen
- realtime polling (3s)
- FIFO заказы
- таймер
- уведомления

---

## Структура
```
/wp-content/themes/your-child-theme/

├── functions.php
├── inc/
│   ├── orders/
│   │   ├── post-type.php
│   │   ├── ajax-create-order.php
│   │   ├── ajax-get-orders.php
│   │   ├── meta-boxes.php
│   │   ├── admin-columns.php
│   │
│   ├── kitchen/
│   │   ├── kitchen-page.php
│   │   ├── enqueue.php
│
├── assets/
│   ├── js/
│   │   ├── kitchen.js
│   │   ├── cart.js
│   │
│   ├── css/
│   │   ├── kitchen.css
│   │   ├── cart.css
│
├── README.md
```