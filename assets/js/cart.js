/* ========================================
   CONFIG
======================================== */
const CONFIG = {
  CART_KEY: "cart",
  TABLE_KEY: "table",
  LAST_ORDER_KEY: "last_order",
  LAST_ORDER_TTL: 1000 * 60 * 30 // 30 мин
};

/* ========================================
   STORAGE
======================================== */
const Storage = {
  get(key, fallback = null) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  getCart() {
    return this.get(CONFIG.CART_KEY, []);
  },

  saveCart(cart) {
    this.set(CONFIG.CART_KEY, cart);
  },

  clearCart() {
    this.remove(CONFIG.CART_KEY);
  },

  getTable() {
    return localStorage.getItem(CONFIG.TABLE_KEY) || "unknown";
  },

  setTable(table) {
    localStorage.setItem(CONFIG.TABLE_KEY, table);
  },

  setLastOrder(data) {
    this.set(CONFIG.LAST_ORDER_KEY, {
      ...data,
      ts: Date.now()
    });
  },

  getLastOrder() {
    const data = this.get(CONFIG.LAST_ORDER_KEY);
    if (!data) return null;

    if (Date.now() - data.ts > CONFIG.LAST_ORDER_TTL) {
      this.remove(CONFIG.LAST_ORDER_KEY);
      return null;
    }

    return data;
  },

  clearLastOrder() {
    this.remove(CONFIG.LAST_ORDER_KEY);
  }
};

/* ========================================
   STORE
======================================== */
const CartStore = {
  cart: [],

  init() {
    this.cart = Storage.getCart();
  },

  commit() {
  Storage.saveCart(this.cart);
  UI.updateBadge();

  // рендерим только если modal открыт
    if (UI.root) {
      UI.render();
    }
  },

  add(item) {
    if (!item?.id) return;
  
    const found = this.cart.find(i => i.id === item.id);
  
    if (found) found.qty++;
    else this.cart.push(item);
  
    this.commit();
  
    notifyAdd(item.title); 
  },

  increase(id) {
    const item = this.cart.find(i => i.id === id);
    if (!item) return;

    item.qty++;
    this.commit();
  },

  decrease(id) {
    const item = this.cart.find(i => i.id === id);
    if (!item) return;

    item.qty--;
    if (item.qty <= 0) {
      this.cart = this.cart.filter(i => i.id !== id);
    }

    this.commit();
  },

  total() {
    return this.cart.reduce((s, i) => s + i.price * i.qty, 0);
  },

  count() {
    return this.cart.reduce((s, i) => s + i.qty, 0);
  }
};

/* ========================================
   API
======================================== */
const API = {
  async createOrder(cart, table) {
    const fd = new FormData();
    fd.append("action", "create_order");
    fd.append("cart", JSON.stringify(cart));
    fd.append("table", table);

    const res = await fetch("/wp-admin/admin-ajax.php", {
      method: "POST",
      body: fd
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.data?.message || "API error");
    }

    return data;
  }
};

/* ========================================
   UI
======================================== */
const UI = {
  root: null,

  init() {
    this.root = document.getElementById("cart-root");
  },

  render() {
    const lastOrder = Storage.getLastOrder();

    if (lastOrder) {
      this.renderReceipt(lastOrder);
    } else {
      this.renderCart();
    }
  },

  /* -------- CART -------- */
  renderCart() {
    if (!this.root) return;
    const cart = CartStore.cart;

    if (!cart.length) {
      this.root.innerHTML = `<div>Корзина пуста</div>`;
      return;
    }

    const items = cart.map(item => `
      <div class="cart-item uk-flex uk-flex-middle uk-flex-between uk-margin-small-bottom">

        <div class="uk-flex uk-flex-middle">
          <img src="${item.img || '/wp-content/uploads/logo-icon.svg'}" class="cart-thumb" />
          <div class="uk-margin-small-left">
            <div>${item.title}</div>
            <div class="uk-text-meta">${item.price} ₽</div>
          </div>
        </div>

        <div class="cart-controls">
          <button class="minus" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button class="plus" data-id="${item.id}">+</button>
        </div>

      </div>
    `).join("");

    this.root.innerHTML = `
      ${items}

      <hr>

      <div class="uk-flex uk-flex-between uk-text-bold">
        <span>Итого:</span>
        <span>${CartStore.total()} ₽</span>
      </div>
      <div><p class="uk-text-meta uk-width-large uk-margin-top">Нажмите «Заказать» или обратитесь к персоналу, чтобы сделать заказ.</p></div>
      <button id="submit-btn"
        class="uk-button uk-button-primary uk-button-large uk-margin-top">
        Заказать
      </button>
    `;

    this.bindCartControls();
  },

  /* -------- RECEIPT -------- */
  renderReceipt(data) {
    if (!this.root) return;
    const items = data.items.map(i => `
      <div class="uk-grid-small uk-flex-middle" uk-grid>
        <div class="uk-width-expand" uk-leader>
          ${i.title} × ${i.qty}
        </div>
        <div>${i.price * i.qty} ₽</div>
      </div>
    `).join("");

    const total = data.items.reduce((s, i) => s + i.price * i.qty, 0);

    this.root.innerHTML = `
      <div class="last-order-box">

        ${items}

        <hr>

        <div class="uk-flex uk-flex-between uk-text-bold">
          <span>Итого:</span>
          <span>${total} ₽</span>
        </div>

        <button id="new-order-btn"
          class="uk-button uk-button-primary uk-button-large uk-margin-large-top">
          Новый заказ
        </button>

      </div>
    `;

    document.getElementById("new-order-btn").onclick = () => {
      Storage.clearLastOrder();
      location.reload();
    };
  },

  /* -------- EVENTS -------- */
  bindCartControls() {
    this.root.querySelectorAll(".plus").forEach(btn => {
      btn.onclick = () => CartStore.increase(Number(btn.dataset.id));
    });

    this.root.querySelectorAll(".minus").forEach(btn => {
      btn.onclick = () => CartStore.decrease(Number(btn.dataset.id));
    });

    const submit = document.getElementById("submit-btn");
    if (submit) submit.onclick = submitOrder;
  },

  updateBadge() {
    const el = document.getElementById("cart-count");
    if (!el) return;

    const count = CartStore.count();

    el.innerText = count;
    el.style.display = count > 0 ? "inline-flex" : "none";
  }
};

/* ========================================
   PRODUCT PARSER
======================================== */
const ProductParser = {
  parse(card, btn) {
    const root = btn.closest("[data-id]");
    const id = Number(root?.dataset.id);
    if (!id) return null;

    const title = card.querySelector(".el-title")?.innerText.trim() || "";
    const price = parseFloat(
      (card.querySelector(".el-meta")?.innerText || "0").replace(/[^\d.]/g, "")
    ) || 0;

    const img =
      card.querySelector("picture source")?.srcset?.split(",")[0]?.split(" ")[0] ||
      card.querySelector("img")?.currentSrc ||
      card.querySelector("img")?.src ||
      "";

    return { id, title, price, img, qty: 1 };
  }
};

/* ========================================
   EVENTS
======================================== */
const Events = {
  bindMenu() {
    document.querySelectorAll(".el-item").forEach(card => {
      const btn = card.querySelector(".uk-button");
      if (!btn) return;

      btn.onclick = (e) => {
        e.preventDefault();
        const item = ProductParser.parse(card, btn);
        if (item) CartStore.add(item);
      };
    });
  }
};
const modal = document.getElementById("cart-modal");

if (modal) {
  modal.addEventListener("shown", () => {
    UI.init();   // ← важно, повторно находим root
    UI.render(); // ← теперь DOM точно есть
  });
}
/* ========================================
   TABLE
======================================== */
function initTable() {
  const params = new URLSearchParams(location.search);
  const table = params.get("table");
  if (table) Storage.setTable(table);
}

/* ========================================
   ORDER
======================================== */
let submitLock = false;

async function submitOrder() {
  if (submitLock) return;

  if (!CartStore.cart.length) {
    alert("Корзина пустая");
    return;
  }

  submitLock = true;

  try {
    const table = Storage.getTable();

    await API.createOrder(CartStore.cart, table);

    Storage.setLastOrder({
      items: CartStore.cart,
      table
    });

    Storage.clearCart();
    CartStore.init();

    UI.render();
    UI.updateBadge();

  } catch (e) {
    alert(e.message);
  } finally {
    submitLock = false;
  }
}

window.submitOrder = submitOrder;
/* ========================================
   HELPERS
======================================== */
function notifyAdd(title) {
  UIkit.notification({
    message: `<span uk-icon="icon: check"></span>
      <span style="margin-left:6px">Добавлено: ${title}</span>`,
    status: 'primary',
    pos: 'top-center',
    timeout: 1500
  });
}; 
/* ========================================
   INIT
======================================== */
document.addEventListener("DOMContentLoaded", () => {
  initTable();

  CartStore.init();
  UI.init();

  UI.updateBadge();

  Events.bindMenu();
});