(function () {
  "use strict";

  /* ========================================
     NAMESPACE
  ======================================== */
  window.Mint = window.Mint || {};
  const Kitchen = {};
  window.Mint.Kitchen = Kitchen;

  /* ========================================
     CONFIG
  ======================================== */
  const CONFIG = {
    POLL_INTERVAL: 3000,
    WARNING_TIME: 120,
    DANGER_TIME: 300
  };

  /* ========================================
     API
  ======================================== */
  const API = {
    async getOrders() {
      const res = await fetch(KITCHEN.ajax_url + "?action=get_orders_full");
      const data = await res.json();

      if (!data.success) throw new Error("Fetch failed");

      return data.data || [];
    },

    async updateStatus(id, status) {
      await fetch(KITCHEN.ajax_url, {
        method: "POST",
        body: new URLSearchParams({
          action: "update_order_status",
          id,
          status
        })
      });
    }
  };

  /* ========================================
     STORE
  ======================================== */
  const Store = {
    orders: new Map(),

    has(id) {
      return this.orders.has(id);
    },

    add(order) {
      this.orders.set(order.id, order);
    },

    update(order) {
      this.orders.set(order.id, order);
    }
  };

  /* ========================================
     UI
  ======================================== */
  const UI = {
    columns: {},

    init() {
      this.columns = {
        new: document.getElementById("col-new"),
        cooking: document.getElementById("col-cooking"),
        done: document.getElementById("col-done"),
      };

      if (!this.columns.new) {
        throw new Error("Kitchen DOM not ready");
      }
    },

    render(order, isNew = false) {
      const el = document.createElement("div");
      el.className = "order-card uk-card uk-card-default uk-card-small uk-border-rounded uk-padding-small";
      el.dataset.id = order.id;

      if (isNew) {
        el.classList.add("new-order");
        setTimeout(() => el.classList.remove("new-order"), 3000);
      }

      const items = (order.cart || []).map(i => `
        <div class="order-item uk-grid-small uk-flex-middle" uk-grid>
          <div class="uk-width-auto">
            <img src="${i.img}" class="order-img" loading="lazy">
          </div>
          <div class="uk-width-expand">
            <div class="uk-text-small uk-text-truncate">${i.title}</div>
          </div>
          <div class="uk-width-auto">
            <span class="uk-badge">×${i.qty}</span>
          </div>
        </div>
      `).join("");

      el.innerHTML = `
        <div class="uk-flex uk-flex-between uk-margin-small-bottom">
          <div class="uk-text-bold">#${order.table}</div>
          <div>
            <div class="uk-text-meta">${new Date(order.time).toLocaleTimeString()}</div>
            <div class="order-timer" data-time="${order.time}">0:00</div>
          </div>
        </div>
        ${items}
      `;

      el.addEventListener("click", () => Events.onClick(order, el));

      return el;
    },

    mount(order, el) {
      this.columns[order.status].appendChild(el);
    },

    remove(el) {
      el.classList.add("removing");
      setTimeout(() => el.remove(), 200);
    }
  };

  /* ========================================
     EVENTS
  ======================================== */
  const Events = {
    next(status) {
      if (status === "new") return "cooking";
      if (status === "cooking") return "done";
      return "done";
    },
  
    async onClick(order, el) {
      const next = this.next(order.status);
  
      // 1. Анимация удаления старого
      UI.remove(el);
  
      // 2. После анимации — вставляем в новую колонку
      setTimeout(() => {
        order.status = next;
  
        const newEl = UI.render(order);
        UI.mount(order, newEl);
  
        // 3. Если DONE → автоудаление через 60 сек
        if (next === "done") {
          setTimeout(() => {
            newEl.classList.add("removing");
            setTimeout(() => newEl.remove(), 200);
          }, 60000); // 60 секунд
        }
  
      }, 200);
  
      // 4. Синхронизация с сервером
      try {
        await API.updateStatus(order.id, next);
        Store.update(order);
      } catch (e) {
        console.error("Status update failed", e);
      }
    }
  };

  /* ========================================
     SYNC
  ======================================== */
  const Sync = {
    first: true,

    process(orders) {
      if (this.first) {
        orders.forEach(o => {
          const el = UI.render(o);
          UI.mount(o, el);
          Store.add(o);
        });
        this.first = false;
        return;
      }

      orders.forEach(o => {
        if (!Store.has(o.id)) {
          const el = UI.render(o, true);
          UI.mount(o, el);
          Store.add(o);
        }
      });
    }
  };

  /* ========================================
     SSE
  ======================================== */
  function initSSE() {
    const source = new EventSource("/wp-content/themes/yootheme-mint/sse-orders.php");

    source.addEventListener("orders", e => {
      const data = JSON.parse(e.data);
      Sync.process(data);
    });

    source.onerror = () => {
      console.warn("SSE fallback");
      source.close();
      setInterval(fetchLoop, CONFIG.POLL_INTERVAL);
    };
  }

  /* ========================================
     FETCH
  ======================================== */
  let isFetching = false;

  async function fetchLoop() {
    if (isFetching) return;
    isFetching = true;

    try {
      const orders = await API.getOrders();
      Sync.process(orders);
    } catch (e) {
      console.error(e);
    } finally {
      isFetching = false;
    }
  }

  /* ========================================
     INIT
  ======================================== */
  function init() {
    UI.init();

    fetchLoop();
    initSSE();

    setInterval(updateTimers, 1000);
  }

  /* ========================================
     TIMER
  ======================================== */
  function updateTimers() {
    const now = Date.now();

    document.querySelectorAll(".order-timer").forEach(el => {
      const created = new Date(el.dataset.time).getTime();
      const diff = Math.floor((now - created) / 1000);

      const m = Math.floor(diff / 60);
      const s = diff % 60;

      el.innerText = `${m}:${s.toString().padStart(2, "0")}`;

      el.classList.remove("warning", "danger");

      if (diff >= CONFIG.DANGER_TIME) el.classList.add("danger");
      else if (diff >= CONFIG.WARNING_TIME) el.classList.add("warning");
    });
  }

  /* ========================================
     SAFE BOOT
  ======================================== */
  document.addEventListener("DOMContentLoaded", init);

})();