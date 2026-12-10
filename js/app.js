// ShopBloomies.pk - E-commerce JavaScript
// Handles cart, wishlist, search, filters, and checkout

const products = [
  {
    id: 1,
    name: "Cute Bear Keychain",
    category: "keychains",
    price: 899,
    image: "images/products/keychain-1.svg",
    description: "Adorable handmade bear keychain with soft pastel colors. Perfect for your bag or keys!",
    colors: ["Pink", "Lavender", "Cream"],
    customizable: true
  },
  {
    id: 2,
    name: "Crochet Flower Bouquet",
    category: "crochet",
    price: 1499,
    image: "images/products/crochet-1.svg",
    description: "Hand-crocheted flowers that never wilt. A beautiful gift that lasts forever.",
    colors: ["Pastel Mix", "Pink & White", "Lavender"],
    customizable: true
  },
  {
    id: 3,
    name: "Aesthetic Gift Hamper",
    category: "hampers",
    price: 2499,
    image: "images/products/giftbox-1.svg",
    description: "Complete gift hamper with beautiful packaging, perfect for any special occasion.",
    colors: ["Peach", "Lavender", "Cream"],
    customizable: false
  },
  {
    id: 4,
    name: "Mini Plush Bunny",
    category: "plushies",
    price: 1299,
    image: "images/products/keychain-1.svg",
    description: "Soft and cuddly mini bunny plushie, handmade with love.",
    colors: ["White", "Pink", "Lavender"],
    customizable: true
  },
  {
    id: 5,
    name: "Personalized Name Keychain",
    category: "personalized",
    price: 1099,
    image: "images/products/keychain-1.svg",
    description: "Custom keychain with your name or a special message. Made just for you!",
    colors: ["Pink", "Lavender", "Cream", "Peach"],
    customizable: true
  },
  {
    id: 6,
    name: "Resin Art Coaster Set",
    category: "resin",
    price: 1199,
    image: "images/products/giftbox-1.svg",
    description: "Handmade resin coasters with dried flowers. Aesthetic and functional.",
    colors: ["Pastel Mix", "Pink", "Lavender"],
    customizable: false
  },
  {
    id: 7,
    name: "Crochet Mini Bouquet",
    category: "minibouquets",
    price: 999,
    image: "images/products/crochet-1.svg",
    description: "Tiny crochet flower bouquet in aesthetic wrapping. Perfect for gifting.",
    colors: ["Pink & White", "Lavender", "Peach"],
    customizable: true
  },
  {
    id: 8,
    name: "Aesthetic Hair Clips Set",
    category: "accessories",
    price: 699,
    image: "images/products/keychain-1.svg",
    description: "Cute aesthetic hair clips with pearls and ribbons. For your daily style.",
    colors: ["Pastel Mix", "Pink", "Cream"],
    customizable: false
  }
];

// State
let cart = JSON.parse(localStorage.getItem('bloomies_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('bloomies_wishlist')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  updateWishlistCount();
  renderProducts();
  setupSearch();
  setupCategoryFilters();
  setupCartModal();
  setupCheckout();
});

// Render products on shop page
function renderProducts(filterCategory = null, searchTerm = '') {
  const container = document.getElementById('products-grid');
  if (!container) return;

  const filtered = products.filter(p => {
    const matchCategory = !filterCategory || p.category === filterCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  container.innerHTML = filtered.map(product => `
    <article class="product-card" data-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <div class="product-overlay">
          <button class="wishlist-btn ${wishlist.includes(product.id) ? 'active' : ''}" onclick="toggleWishlist(${product.id})">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78 1 1 0 0 0 1.41 0L12 8.5l3.72 3.72a1 1 0 0 0 1.41 0 5.5 5.5 0 0 0 7.78-7.78z"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-price">PKR ${product.price.toLocaleString()}</p>
        ${product.customizable ? '<span class="custom-badge">✨ Customizable</span>' : ''}
        <div class="product-actions">
          <button class="btn-add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
          <button class="btn-quick-view" onclick="openProductDetail(${product.id})">Quick View</button>
        </div>
      </div>
    </article>
  `).join('');
}

// Search functionality
function setupSearch() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    renderProducts(null, e.target.value);
  });
}

// Category filter
function setupCategoryFilters() {
  const filterBtns = document.querySelectorAll('.category-filter');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.dataset.category;
      renderProducts(category === 'all' ? null : category);
    });
  });
}

// Cart functions
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  updateCartCount();
  showNotification(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartCount();
  renderCart();
}

function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    saveCart();
    updateCartCount();
    renderCart();
  }
}

function saveCart() {
  localStorage.setItem('bloomies_cart', JSON.stringify(cart));
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badges = document.querySelectorAll('.cart-count');
  badges.forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Wishlist functions
function toggleWishlist(productId) {
  const index = wishlist.indexOf(productId);
  if (index > -1) {
    wishlist.splice(index, 1);
  } else {
    wishlist.push(productId);
  }
  localStorage.setItem('bloomies_wishlist', JSON.stringify(wishlist));
  updateWishlistCount();
  renderProducts(); // Re-render to update heart states
}

function updateWishlistCount() {
  const badges = document.querySelectorAll('.wishlist-count');
  badges.forEach(badge => {
    badge.textContent = wishlist.length;
    badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  });
}

// Cart modal
function setupCartModal() {
  const cartBtn = document.getElementById('cart-btn');
  const cartModal = document.getElementById('cart-modal');
  const closeCart = document.getElementById('close-cart');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (cartBtn) cartBtn.addEventListener('click', () => {
    renderCart();
    cartModal.classList.add('active');
  });

  if (closeCart) closeCart.addEventListener('click', () => {
    cartModal.classList.remove('active');
  });

  if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
    cartModal.classList.remove('active');
    window.location.href = 'checkout.html';
  });

  // Close on outside click
  if (cartModal) {
    cartModal.addEventListener('click', (e) => {
      if (e.target === cartModal) cartModal.classList.remove('active');
    });
  }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty 🌸</p>
        <button onclick="document.getElementById('cart-modal').classList.remove('active')" class="btn-continue">Continue Shopping</button>
      </div>
    `;
    totalEl.textContent = 'PKR 0';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-image">
      <div class="cart-item-info">
        <h4 class="cart-item-title">${item.name}</h4>
        <p class="cart-item-price">PKR ${item.price.toLocaleString()}</p>
        <div class="cart-item-quantity">
          <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id)}">Remove</button>
    </div>
  `).join('');

  totalEl.textContent = `PKR ${getCartTotal().toLocaleString()}`;
}

// Notification
function showNotification(message) {
  let notification = document.getElementById('notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'notification';
    notification.style.cssText = `
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      background: #880e4f;
      color: white;
      padding: 12px 24px;
      border-radius: 50px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      z-index: 1000;
      font-family: 'Dancing Script', cursive;
      font-size: 1.2rem;
      opacity: 0;
      transition: opacity 0.3s;
    `;
    document.body.appendChild(notification);
  }

  notification.textContent = message;
  notification.style.opacity = '1';
  setTimeout(() => {
    notification.style.opacity = '0';
  }, 3000);
}

// Product detail
function openProductDetail(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  localStorage.setItem('bloomies_selected_product', JSON.stringify(product));
  window.location.href = `product.html?id=${product.id}`;
}

// Checkout setup
function setupCheckout() {
  const form = document.getElementById('checkout-form');
  const codBtn = document.getElementById('cod-btn');
  const onlineBtn = document.getElementById('online-btn');
  const whatsappBtn = document.getElementById('whatsapp-btn');

  if (!form) return;

  // Load cart items for checkout
  renderCheckoutItems();

  // Payment method toggle
  let selectedPayment = 'cod';
  if (codBtn) codBtn.addEventListener('click', () => {
    selectedPayment = 'cod';
    codBtn.classList.add('active');
    onlineBtn.classList.remove('active');
  });
  if (onlineBtn) onlineBtn.addEventListener('click', () => {
    selectedPayment = 'online';
    onlineBtn.classList.add('active');
    codBtn.classList.remove('active');
  });

  // Form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const order = {
      id: 'BL' + Date.now(),
      date: new Date().toISOString(),
      customer: {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        city: formData.get('city')
      },
      items: [...cart],
      total: getCartTotal(),
      payment: selectedPayment,
      status: 'confirmed'
    };

    // Save order
    const orders = JSON.parse(localStorage.getItem('bloomies_orders') || '[]');
    orders.push(order);
    localStorage.setItem('bloomies_orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    saveCart();
    updateCartCount();

    // WhatsApp order
    const whatsappMessage = `*New Order from ShopBloomies.pk*\n\n*Order ID:* ${order.id}\n*Customer:* ${order.customer.name}\n*Phone:* ${order.customer.phone}\n*City:* ${order.customer.city}\n*Items:*\n${cart.map(i => `- ${i.name} x${i.quantity} = PKR ${i.price * i.quantity}`).join('\n')}\n*Total:* PKR ${order.total.toLocaleString()}\n*Payment:* ${selectedPayment === 'cod' ? 'Cash on Delivery' : 'Online Payment'}\n*Address:* ${order.customer.address}, ${order.customer.city}`;
    
    const whatsappUrl = `https://wa.me/923000000000?text=${encodeURIComponent(whatsappMessage)}`;

    if (whatsappBtn) {
      whatsappBtn.href = whatsappUrl;
      whatsappBtn.click();
    }

    // Show success
    alert(`Order confirmed! Order ID: ${order.id}\nYou will be redirected to WhatsApp to complete your order.`);
    window.location.href = 'index.html';
  });
}

function renderCheckoutItems() {
  const container = document.getElementById('checkout-items');
  const totalEl = document.getElementById('checkout-total');
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = '<p>No items in cart</p>';
    totalEl.textContent = 'PKR 0';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="checkout-item">
      <span>${item.name} x${item.quantity}</span>
      <span>PKR ${(item.price * item.quantity).toLocaleString()}</span>
    </div>
  `).join('');

  totalEl.textContent = `PKR ${getCartTotal().toLocaleString()}`;
}

// Global functions for HTML onclick
window.addToCart = addToCart;
window.toggleWishlist = toggleWishlist;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.openProductDetail = openProductDetail;