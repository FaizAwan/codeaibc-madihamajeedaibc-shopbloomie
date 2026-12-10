// ShopBloomie.pk - Application Logic
// Cart, wishlist, rendering, and UI interactions

let cart = JSON.parse(localStorage.getItem("sb_cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("sb_wishlist")) || [];

function saveCart() {
  localStorage.setItem("sb_cart", JSON.stringify(cart));
  updateCartBadge();
}

function saveWishlist() {
  localStorage.setItem("sb_wishlist", JSON.stringify(wishlist));
  renderWishlistBadge();
}

function updateCartBadge() {
  const badge = document.querySelector(".cart-count .badge");
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  if (badge) {
    badge.textContent = total;
    badge.style.display = total > 0 ? "flex" : "none";
  }
}

function addToCart(id, qty = 1) {
  const product = getProduct(id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id, qty });
  }
  saveCart();
  showToast("Added to cart");
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else saveCart();
  renderCart();
}

function toggleWishlist(id) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) wishlist.push(id);
  else wishlist.splice(idx, 1);
  saveWishlist();
  renderProductPage();
  renderWishlist();
}

function isInWishlist(id) {
  return wishlist.includes(id);
}

function renderWishlistBadge() {
  const badges = document.querySelectorAll(".wishlist-badge");
  badges.forEach(b => {
    const id = b.dataset.id;
    if (id && isInWishlist(id)) b.classList.add("active");
    else b.classList.remove("active");
  });
}

function showToast(msg) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// Render product cards (collections.html)
function renderProducts(containerId, items, filters) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  if (items.length === 0) {
    container.innerHTML = `<p style="text-align:center; grid-column: 1/-1; color: var(--color-ink-light);">No products found.</p>`;
    return;
  }

  items.forEach(p => {
    const inWish = isInWishlist(p.id);
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-image">
        <img src="${p.image}" alt="${p.alt}" loading="lazy" width="400" height="400">
        <div class="product-actions">
          <button class="btn btn-outline" onclick="addToCart('${p.id}')" aria-label="Add ${p.name} to cart">Add</button>
          <button class="btn btn-outline" onclick="toggleWishlist('${p.id}')" aria-label="${inWish ? 'Remove from' : 'Add to'} wishlist">
            ${inWish ? '♥' : '♡'}
          </button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">Rs ${p.price.toLocaleString()}</div>
        <div class="product-footer">
          <button class="btn btn-primary" onclick="addToCart('${p.id}')">Add to Cart</button>
          <button class="btn btn-outline" onclick="location.href='product.html?id=${p.id}'>View</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// Render product detail page
function renderProductPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const product = getProduct(id);
  if (!product) {
    document.body.innerHTML = `<div style="text-align:center;padding:4rem;"><h1>Product not found</h1><a href="collections.html" class="btn btn-primary">Browse Collections</a></div>`;
    return;
  }

  document.title = `${product.name} - ShopBloomie.pk`;
  const inWish = isInWishlist(product.id);

  const container = document.getElementById("product-root");
  if (!container) return;

  container.innerHTML = `
    <div class="product-detail">
      <div>
        <div class="product-main-image">
          <img src="${product.image}" alt="${product.alt}" width="800" height="800">
        </div>
      </div>
      <div class="product-info-detail">
        <div class="product-category-badge">${product.category}</div>
        <h1>${product.name}</h1>
        <div class="product-price-detail">Rs ${product.price.toLocaleString()}</div>
        <div class="product-description">${product.description}</div>
        <div class="wishlist-badge" data-id="${product.id}" onclick="toggleWishlist('${product.id}')" role="button" tabindex="0" aria-label="${inWish ? 'Remove from' : 'Add to'} wishlist">
          ${inWish ? '♥' : '♡'} ${inWish ? 'Saved' : 'Save to wishlist'}
        </div>
        <div class="quantity-selector">
          <label for="qty">Quantity</label>
          <input type="number" id="qty" value="1" min="1" max="10">
        </div>
        <div class="buy-actions">
          <button class="btn btn-primary" onclick="addToCart('${product.id}', document.getElementById('qty').valueAsNumber || 1)">Add to Cart</button>
          <button class="btn btn-whatsapp" onclick="whatsappOrder('${product.id}')">Order on WhatsApp</button>
        </div>
      </div>
    </div>
  `;
  renderWishlistBadge();
}

// WhatsApp order
function whatsappOrder(id) {
  const product = getProduct(id);
  if (!product) return;
  const msg = `Hello ShopBloomie.pk! I want to order: ${product.name} - Rs ${product.price.toLocaleString()}`;
  const url = `https://wa.me/923000000000?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

// Render cart page
function renderCart() {
  const container = document.getElementById("cart-root");
  const totalEl = document.getElementById("cart-total");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <h2>Your cart is empty</h2>
        <p style="color: var(--color-ink-light); margin-bottom: 2rem;">Looks like you haven't added anything yet.</p>
        <a href="collections.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    if (totalEl) totalEl.textContent = "Rs 0";
    return;
  }

  container.innerHTML = cart.map(item => {
    const p = getProduct(item.id);
    if (!p) return "";
    return `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${p.image}" alt="${p.alt}" loading="lazy">
        </div>
        <div>
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">Rs ${p.price.toLocaleString()}</div>
        </div>
        <div class="cart-item-controls">
          <button onclick="updateQty('${p.id}', -1)">−</button>
          <input type="number" value="${item.qty}" min="1" onchange="updateQty('${p.id}', this.valueAsNumber - ${item.qty})">
          <button onclick="updateQty('${p.id}', 1)">+</button>
          <button style="margin-left:1rem; background:none; border:none; color: var(--color-error); cursor:pointer;" onclick="removeFromCart('${p.id}')">Remove</button>
        </div>
      </div>
    `;
  }).join("");

  const total = cart.reduce((sum, item) => {
    const p = getProduct(item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  if (totalEl) totalEl.textContent = `Rs ${total.toLocaleString()}`;
}

// Render wishlist page
function renderWishlist() {
  const container = document.getElementById("wishlist-root");
  if (!container) return;

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="wishlist-empty">
        <h2>Your wishlist is empty</h2>
        <p style="color: var(--color-ink-light); margin-bottom: 2rem;">Save your favourite items for later.</p>
        <a href="collections.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  const items = wishlist.map(id => getProduct(id)).filter(Boolean);
  container.innerHTML = items.map(p => `
    <article class="product-card">
      <div class="product-image">
        <img src="${p.image}" alt="${p.alt}" loading="lazy" width="400" height="400">
        <div class="product-actions">
          <button class="btn btn-outline" onclick="addToCart('${p.id}')">Add to Cart</button>
          <button class="btn btn-outline" onclick="toggleWishlist('${p.id}')">♥</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">Rs ${p.price.toLocaleString()}</div>
        <div class="product-footer">
          <button class="btn btn-primary" onclick="addToCart('${p.id}')">Add to Cart</button>
          <button class="btn btn-outline" onclick="location.href='product.html?id=${p.id}'>View</button>
        </div>
      </div>
    </article>
  `).join("");
}

// Contact form
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("form-message");
    const name = form.elements["name"].value.trim();
    const email = form.elements["email"].value.trim();
    if (!name || !email) {
      msgEl.textContent = "Please fill in all required fields.";
      msgEl.className = "form-message error";
      msgEl.style.display = "block";
      return;
    }
    const whatsappMsg = `Hello ShopBloomie.pk, my name is ${name} (${email}). I'd like to place an order.`;
    const url = `https://wa.me/923000000000?text=${encodeURIComponent(whatsappMsg)}`;
    window.open(url, "_blank");
    msgEl.textContent = "Thank you! Opening WhatsApp to complete your message.";
    msgEl.className = "form-message success";
    msgEl.style.display = "block";
    form.reset();
  });
}

// Mobile menu
function initMobileMenu() {
  const btn = document.querySelector(".mobile-menu-btn");
  const menu = document.querySelector(".mobile-menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", () => {
    menu.style.display = menu.style.display === "block" ? "none" : "block";
  });
}

// Toast styles
const toastStyle = document.createElement("style");
toastStyle.textContent = `
  .toast {
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%) translateY(100px);
    background: var(--color-ink);
    color: var(--color-white);
    padding: 0.75rem 1.5rem;
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
    opacity: 0;
    transition: transform 0.3s, opacity 0.3s;
    z-index: 1000;
  }
  .toast.show {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
`;
document.head.appendChild(toastStyle);

// Init
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderWishlistBadge();
  initMobileMenu();
  initContactForm();

  if (document.getElementById("product-root")) renderProductPage();
  if (document.getElementById("cart-root")) renderCart();
  if (document.getElementById("wishlist-root")) renderWishlist();
});