/* ================================
   BOOTSTRAP
================================ */
if (window.__kitchenAppLoaded) {
  console.warn("Kitchen already initialized");
} else {
  try {
    initKitchen();
    window.__kitchenAppLoaded = true;
  } catch (e) {
    console.error("Kitchen init failed", e);
  }
}

/* ================================
   INIT
================================ */
function initKitchen() {

  const columns = {
    new: document.getElementById("col-new"),
    cooking: document.getElementById("col-cooking"),
    done: document.getElementById("col-done"),
  };

  if (!columns.new || !columns.cooking || !columns.done) {
    console.error("Kitchen columns not found");
    return;
  }

  const POLL_INTERVAL = 3000;

  /* ================================
     STATE
  ================================= */
  const knownOrders = new Map(); // id → { el, status }
  let isFirstLoad = true;
  let isFetching = false;

  /* ================================
     AUDIO
  ================================= */
  const audio = new Audio("/wp-content/uploads/beep_short.ogg");

  /* ================================
     HELPERS
  ================================= */
  const formatTime = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getNextStatus = (status) => {
    if (status === "new") return "cooking";
    if (status === "cooking") return "done";
    return "done";
  };

  /* ================================
     RENDER
  ================================= */
  function renderOrder(order, isNew = false) {

    const el = document.createElement("div");
  
    el.className = `
      order-card 
      uk-card 
      uk-card-default 
      uk-card-small 
      uk-border-rounded 
      uk-padding-small
    `;
  
    el.dataset.id = order.id;
  
    if (isNew) {
      el.classList.add("new-order");
      setTimeout(() => el.classList.remove("new-order"), 3000);
    }
  
    const itemsHTML = (order.cart || []).map(item => `
      <div class="order-item uk-grid-small uk-flex-middle" uk-grid>
    
        <!-- IMAGE -->
        <div class="uk-width-auto">
          <img src="${item.img}" class="order-img">
        </div>
    
        <!-- TITLE -->
        <div class="uk-width-expand">
          <div class="uk-text-small uk-text-truncate">
            ${item.title}
          </div>
        </div>
    
        <!-- QTY -->
        <div class="uk-width-auto">
          <span class="uk-badge">×${item.qty}</span>
        </div>
    
      </div>
    `).join("");
  
    el.innerHTML = `
      <div class="order-header uk-flex uk-flex-between uk-margin-small-bottom">
  
        <div class="order-table uk-text-bold">
          #${order.table || "?"}
        </div>
  
        <div class="uk-text-right">
          <div class="order-time uk-text-meta">
            ${formatTime(order.time)}
          </div>
          <div class="order-timer uk-text-bold" data-time="${order.time}">
            0:00
          </div>
        </div>
  
      </div>
  
      <div class="order-items uk-margin-small-top">
        ${itemsHTML}
      </div>
    `;
  
    /* CLICK */
    el.addEventListener("click", async () => {
      const current = order.status || "new";
      const next = getNextStatus(current);
  
      await updateOrderStatus(order.id, next);
  
      el.classList.add("removing");
  
      setTimeout(() => {
        el.remove();
  
        if (next !== "done") {
          order.status = next;
          const newEl = renderOrder(order, false);
          columns[next].appendChild(newEl);
          knownOrders.set(order.id, { el: newEl, status: next });
        } else {
          knownOrders.delete(order.id);
        }
      }, 200);
    });
  
    return el;
  }

  /* ================================
     NOTIFY
  ================================= */
  function notify(order) {

    const n = document.createElement("div");
    n.innerText = "Новый заказ — стол " + order.table;

    Object.assign(n.style, {
      position: "fixed",
      top: "20px",
      right: "20px",
      background: "#22c55e",
      color: "#000",
      padding: "10px 14px",
      borderRadius: "10px",
      zIndex: 9999,
      fontSize: "14px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.4)"
    });

    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2500);

    try {
      audio.currentTime = 0;
      audio.play();
    } catch {}
  }

  /* ================================
     API
  ================================= */
  async function updateOrderStatus(id, status) {
    try {
      await fetch(KITCHEN.ajax_url, {
        method: "POST",
        body: new URLSearchParams({
          action: "update_order_status",
          id,
          status
        })
      });
    } catch (e) {
      console.error("Status update failed", e);
    }
  }

  /* ================================
     FETCH
  ================================= */
  async function fetchOrders() {
    if (isFetching) return;
    isFetching = true;

    try {
      const res = await fetch(KITCHEN.ajax_url + "?action=get_orders_full");
      const data = await res.json();

      if (!data.success) return;

      const orders = data.data || [];

      orders.forEach(order => {

        const status = order.status || "new";

        // FIRST LOAD
        if (isFirstLoad) {
          const el = renderOrder(order, false);
          columns[status].appendChild(el);

          knownOrders.set(order.id, { el, status });
          return;
        }

        // NEW ORDER
        if (!knownOrders.has(order.id)) {
          const el = renderOrder(order, true);
          columns[status].appendChild(el);

          knownOrders.set(order.id, { el, status });

          if (status === "new") notify(order);
        }

      });

      isFirstLoad = false;

    } catch (e) {
      console.error("Fetch error", e);
    } finally {
      isFetching = false;
    }
  }

  /* ================================
     TIMER
  ================================= */
  function updateTimers() {
    const now = Date.now();

    document.querySelectorAll(".order-timer").forEach(el => {
      const created = new Date(el.dataset.time).getTime();
      const diff = Math.floor((now - created) / 1000);

      el.innerText = formatTimer(diff);

      el.classList.remove("warning", "danger");

      if (diff >= 300) el.classList.add("danger");
      else if (diff >= 120) el.classList.add("warning");
    });
  }

  /* ================================
     START
  ================================= */
  async function start() {
    await fetchOrders();
    setInterval(fetchOrders, POLL_INTERVAL);
    setInterval(updateTimers, 1000);
  }

  start();
}