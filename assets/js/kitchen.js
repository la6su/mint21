const app = document.getElementById("kitchen-app");

let knownOrders = new Map();

function formatTime(dateString) {
    const date = new Date(dateString);

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}
/* ================================
   RENDER
================================ */
function renderOrder(order, isNew = false) {
    const el = document.createElement("div");

    el.className = "order-card uk-card uk-card-default uk-card-body uk-border-rounded";

    if (isNew) {
        el.classList.add("new-order");
        setTimeout(() => el.classList.remove("new-order"), 4000);
    }

    let items = "";

    order.cart.forEach(item => {
        items += `
      <div class="order-item uk-flex uk-flex-middle uk-margin-small-bottom">
        <img src="${item.img}" class="order-img" />
        <div class="uk-flex-1">${item.title}</div>
        <div class="uk-badge">×${item.qty}</div>
      </div>
    `;
    });

    el.innerHTML = `
    <div class="order-header uk-flex uk-flex-between uk-margin-bottom">
      <div>
        <div class="uk-text-meta">Стол</div>
        <div class="order-table">${order.table}</div>
      </div>

      <div class="uk-text-right">
        <div class="order-time">${formatTime(order.time)}</div>
        <div class="order-timer" data-time="${order.time}">0:00</div>
      </div>
    </div>

    <div>${items}</div>
  `;

    return el;
}

/* ================================
   STATE
================================ */
let knownOrders = new Map(); // id → DOM element
let isFirstLoad = true;

/* ================================
   FETCH
================================ */
async function fetchOrders() {
    const res = await fetch(KITCHEN.ajax_url + "?action=get_orders_full");
    const data = await res.json();

    if (!data.success) return;

    const orders = data.data;

    orders.forEach(order => {

        // первый заход → просто рендер без звука
        if (isFirstLoad) {
            const el = renderOrder(order, false);

            app.appendChild(el);
            knownOrders.set(order.id, el);

            return;
        }

        // новый заказ
        if (!knownOrders.has(order.id)) {
            const el = renderOrder(order, true);

            app.appendChild(el);
            knownOrders.set(order.id, el);

            notify(order); // звук + визуал
        }

    });

    isFirstLoad = false;
}

/* ================================
   TIMER
================================ */
function updateTimers() {
    document.querySelectorAll(".order-timer").forEach(el => {
        const created = new Date(el.dataset.time);
        const now = new Date();

        const diff = Math.floor((now - created) / 1000);

        const min = Math.floor(diff / 60);
        const sec = diff % 60;

        el.innerText = `${min}:${sec.toString().padStart(2, "0")}`;

        el.classList.remove("warning", "danger");

        if (min >= 5) el.classList.add("danger");
        else if (min >= 2) el.classList.add("warning");
    });
}

/* ================================
   NOTIFY
================================ */
function notify(order) {
    // визуал
    const n = document.createElement("div");
    n.innerText = "Новый заказ — стол " + order.table;

    Object.assign(n.style, {
        position: "fixed",
        top: "20px",
        right: "20px",
        background: "#22c55e",
        color: "#000",
        padding: "10px 15px",
        borderRadius: "8px",
        zIndex: 9999
    });

    document.body.appendChild(n);
    setTimeout(() => n.remove(), 3000);

    // 🔊 звук
    const audio = new Audio("https://mint21.ru/wp-content/uploads/beep_short.ogg");
    audio.play();
}

/* ================================
   INIT
================================ */

// первый рендер
fetchOrders();

// realtime
setInterval(fetchOrders, 3000);

// таймер
setInterval(updateTimers, 1000);
