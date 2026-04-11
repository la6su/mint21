/* ========================================
   CONFIG
======================================== */
const CART_KEY = "cart";
const TABLE_KEY = "table";

/* ========================================
   STORAGE
======================================== */
const Storage = {
  getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  },

  saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  },

  clearCart() {
    localStorage.removeItem(CART_KEY);
  },

  getTable() {
    return localStorage.getItem(TABLE_KEY) || "unknown";
  },

  setTable(table) {
    localStorage.setItem(TABLE_KEY, table);
  }
};

/* ========================================
   STATE (single source of truth)
======================================== */
const CartStore = {
  cart: [],

  init() {
    this.cart = Storage.getCart();
  },

  commit() {
    Storage.saveCart(this.cart);
    UI.render();
  },

  add(item) {
    if (!item.id || isNaN(item.id)) return;

    const existing = this.cart.find(i => i.id === item.id);

    if (existing) {
      existing.qty += 1;
    } else {
      this.cart.push(item);
    }

    this.commit();
  },

  decrease(id) {
    const item = this.cart.find(i => i.id === id);
    if (!item) return;

    item.qty -= 1;

    if (item.qty <= 0) {
      this.cart = this.cart.filter(i => i.id !== id);
    }

    this.commit();
  },

  increase(id) {
    const item = this.cart.find(i => i.id === id);
    if (!item) return;

    item.qty += 1;
    this.commit();
  },

  total() {
    return this.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  count() {
    return this.cart.reduce((sum, i) => sum + i.qty, 0);
  }
};

/* ========================================
   API LAYER
======================================== */
const API = {
  async createOrder(cart, table) {
    const formData = new FormData();
    formData.append("action", "create_order");
    formData.append("cart", JSON.stringify(cart));
    formData.append("table", table);

    const res = await fetch("/wp-admin/admin-ajax.php", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.data?.message || "API error");
    }

    return data;
  }
};

/* ========================================
   UI LAYER
======================================== */
const UI = {
  container: null,
  totalEl: null,
  countEl: null,

  init() {
    this.container = document.querySelector("#cart-items");
    this.totalEl = document.querySelector("#cart-total");
    this.countEl = document.querySelector("#cart-count");
  },

  render() {
    if (!this.container) return;

    const cart = CartStore.cart;

    this.container.innerHTML = "";

    if (cart.length === 0) {
      this.container.innerHTML = "<div>Корзина пуста</div>";

      if (this.totalEl) this.totalEl.innerText = "0 ₽";
      if (this.countEl) this.countEl.innerText = "0";
      return;
    }

    cart.forEach(item => {
      const el = document.createElement("div");
      el.className = "cart-item";

      el.innerHTML = `
        <div class="cart-item-left">
          <img src="${item.img}" class="cart-thumb" loading="lazy"/>
        </div>

        <div class="cart-item-center">
          <div class="cart-item-title">${item.title}</div>

          <div class="cart-item-bottom">
            <div class="cart-item-controls">
              <button class="cart-minus uk-button uk-button-small uk-button-primary" data-id="${item.id}">-</button>
              <span>${item.qty}</span>
              <button class="cart-plus uk-button uk-button-small uk-button-primary" data-id="${item.id}">+</button>
            </div>

            <div class="cart-item-price">${item.price * item.qty} ₽</div>
          </div>
        </div>
      `;

      this.container.appendChild(el);
    });

    if (this.totalEl) {
      this.totalEl.innerText = CartStore.total() + " ₽";
    }

    if (this.countEl) {
      this.countEl.innerText = CartStore.count();
    }

    this.bindControls();
  },

  bindControls() {
    document.querySelectorAll(".cart-plus").forEach(btn => {
      btn.onclick = () => {
        const id = Number(btn.dataset.id);
        CartStore.increase(id);
      };
    });

    document.querySelectorAll(".cart-minus").forEach(btn => {
      btn.onclick = () => {
        const id = Number(btn.dataset.id);
        CartStore.decrease(id);
      };
    });
  }
};

/* ========================================
   DOM EXTRACTION (decoupled)
======================================== */
const ProductParser = {
  parse(card, btn) {
    const root = btn.closest("[data-id]");
    const id = Number(root?.dataset.id);

    if (!id || isNaN(id)) {
      console.error("INVALID ID", card);
      return null;
    }

    const title = card.querySelector(".el-title")?.innerText.trim() || "";
    const priceText = card.querySelector(".el-meta")?.innerText || "0";
    const price = parseFloat(priceText.replace(/[^\d.]/g, "")) || 0;

    let img = "";

    const picture = card.querySelector("picture source");

    if (picture) {
      const srcset = picture.getAttribute("srcset");
      if (srcset) {
        img = srcset.split(",")[0].split(" ")[0];
      }
    }

    if (!img) {
      const imgEl = card.querySelector("img");
      if (imgEl) {
        img = imgEl.currentSrc || imgEl.src || "";
      }
    }

    return {
      id,
      title,
      price,
      img,
      qty: 1
    };
  }
};

/* ========================================
   EVENTS
======================================== */
const Events = {
  bindAddToCart() {
    document.querySelectorAll(".el-item").forEach(card => {
      const btn = card.querySelector(".uk-button");
      if (!btn) return;

      btn.addEventListener("click", (e) => {
        e.preventDefault();

        const item = ProductParser.parse(card, btn);
        if (!item) return;

        CartStore.add(item);
      });
    });
  }
};

/* ========================================
   TABLE DETECTION
======================================== */
function initTable() {
  const params = new URLSearchParams(window.location.search);
  const table = params.get("table");

  if (table) {
    Storage.setTable(table);
    console.log("Table detected:", table);
  }
}

/* ========================================
   ORDER SUBMIT
======================================== */
let submitLock = false;

async function submitOrder() {
  if (submitLock) return;

  const cart = CartStore.cart;

  if (cart.length === 0) {
    alert("Корзина пустая");
    return;
  }

  submitLock = true;

  try {
    const table = Storage.getTable();

    await API.createOrder(cart, table);

    alert("Заказ принят!");

    Storage.clearCart();
    CartStore.init();
    UI.render();

  } catch (e) {
    console.error(e);
    alert("Ошибка: " + e.message);
  } finally {
    submitLock = false;
  }
}

window.submitOrder = submitOrder;

/* ========================================
   INIT
======================================== */
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    initTable();

    CartStore.init();
    UI.init();
    UI.render();

    Events.bindAddToCart();
  }, 200);
});