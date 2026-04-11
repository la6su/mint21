// ===== CONFIG =====
const CART_KEY = "cart";
const TABLE_KEY = "table";

// ===== STORAGE =====
function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    initTable();
    initAddToCartButtons();
    renderCart();
  }, 300);
});

// ===== TABLE FROM QR =====
function initTable() {
  const params = new URLSearchParams(window.location.search);
  const table = params.get("table");

  if (table) {
    localStorage.setItem(TABLE_KEY, table);
    console.log("Table detected:", table);
  }
}

// ===== ADD TO CART =====
function initAddToCartButtons() {

  
  document.querySelectorAll(".el-item").forEach(card => {
    const btn = card.querySelector(".uk-button");

    if (!btn) return;

    btn.addEventListener("click", (e) => {
      e.preventDefault();

      const title = card.querySelector(".el-title")?.innerText.trim();
      const priceText = card.querySelector(".el-meta")?.innerText || "0";
      const price = parseFloat(priceText.replace(/[^\d.]/g, ""));

      const root = btn.closest("[data-id]");
      const id = Number(root?.dataset.id);

      if (!id || isNaN(id)) {
        console.error("INVALID ID:", card.dataset.id, card);
        return;
      }

      const picture = card.querySelector("picture source");

      let img = "";
      
      if (picture) {
        const srcset = picture.getAttribute("srcset");
      
        if (srcset) {
          // берём первую (обычно smallest)
          img = srcset.split(",")[0].split(" ")[0];
        }
      }
      
      // fallback
      if (!img) {
        const imgEl = card.querySelector("img");
        if (imgEl) {
          img = imgEl.currentSrc || imgEl.src || "";
        }
      }
      
      setTimeout(() => {
        addToCart({
          id,
          title,
          price,
          img,
          qty: 1
        });
      }, 50);
    });
  });
}

function addToCart(item) {
    if (!item.id || isNaN(item.id)) {
    console.error("INVALID ITEM:", item);
    return;
  }
  const cart = getCart();

  const existing = cart.find(i => i.id === item.id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push(item);
  }
console.log("ADD TO CART ID:", item.id);
  saveCart(cart);
  renderCart();
}

// ===== REMOVE =====
function decreaseItem(id) {
  let cart = getCart();

  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty -= 1;

  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }

  saveCart(cart);
  renderCart();
}

// ===== SAVE =====
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ===== TOTAL =====
function getTotal() {
  const cart = getCart();

  return cart.reduce((sum, item) => {
    return sum + item.price * item.qty;
  }, 0);
}

// ===== RENDER =====
function renderCart() {
  const cart = getCart();

  const container = document.querySelector("#cart-items");
  const totalEl = document.querySelector("#cart-total");
  const countEl = document.querySelector("#cart-count");

  if (!container) return;

  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<div>Корзина пуста</div>";
    
    if (totalEl) totalEl.innerText = "0 ₽";
    if (countEl) countEl.innerText = "0";

    return;
  }

  cart.forEach(item => {
    const el = document.createElement("div");
    el.className = "cart-item";

    el.innerHTML = `
      <div class="cart-item-left">
        <img src="${item.img}" class="cart-thumb" />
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

    container.appendChild(el);
  });

  if (totalEl) totalEl.innerText = getTotal() + " ₽";

  if (countEl) {
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    countEl.innerText = count;
  }

  bindCartControls();
}

// ===== CONTROLS =====
function bindCartControls() {
  document.querySelectorAll(".cart-plus").forEach(btn => {
    btn.onclick = () => {
      const id = Number(btn.dataset.id);

      const cart = getCart();
      const item = cart.find(i => i.id === id);

      if (item) {
        item.qty += 1;
        saveCart(cart);
        renderCart();
      }
    };
  });

  document.querySelectorAll(".cart-minus").forEach(btn => {
    btn.onclick = () => {
      decreaseItem(Number(btn.dataset.id));
    };
  });
}

// ===== SUBMIT ORDER =====
async function submitOrder() {
  const cart = getCart();

  if (cart.length === 0) {
    alert("Корзина пустая");
    return;
  }

  const table = localStorage.getItem(TABLE_KEY) || "unknown";

  try {
    const formData = new FormData();
    formData.append("action", "create_order");
    formData.append("cart", JSON.stringify(cart));
    formData.append("table", table);

    const res = await fetch("/wp-admin/admin-ajax.php", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (data.success) {
      alert("Заказ принят!");

      localStorage.removeItem(CART_KEY);
      renderCart();
    } else {
      alert("Ошибка: " + (data.data?.message || "unknown"));
    }

  } catch (e) {
    console.error(e);
    alert("Ошибка соединения");
  }
}

// ===== EXPOSE =====
window.submitOrder = submitOrder;