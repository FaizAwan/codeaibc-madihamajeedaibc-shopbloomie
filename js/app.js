// ShopBloomies.pk - E-commerce JavaScript
// All data, cart, wishlist, and UI interactions

// Product data with PKR prices
const products = [
    {
        id: 1,
        name: "Pastel Daisy Keychain",
        category: "keychains",
        price: 450,
        originalPrice: 550,
        image: "images/products/keychain-1.svg",
        images: ["images/products/keychain-1.svg"],
        colors: ["#FFB7CE", "#D8BFD8", "#FFDAB9", "#FFF5E6"],
        description: "A cute handmade daisy keychain in pastel colors. Perfect for bags, keys, or as a gift charm.",
        inStock: true,
        badge: "Sale"
    },
    {
        id: 2,
        name: "Crochet Rose Bouquet",
        category: "crochet",
        price: 1800,
        originalPrice: 2200,
        image: "images/products/crochet-1.svg",
        images: ["images/products/crochet-1.svg"],
        colors: ["#FFB7CE", "#D8BFD8", "#FFDAB9"],
        description: "Everlasting crochet roses in a beautiful bouquet. No water needed, just love!",
        inStock: true,
        badge: "Best Seller"
    },
    {
        id: 3,
        name: "Aesthetic Gift Box",
        category: "accessories",
        price: 1200,
        originalPrice: null,
        image: "images/products/giftbox-1.svg",
        images: ["images/products/giftbox-1.svg"],
        colors: ["#FFF5E6", "#FFB7CE", "#D8BFD8"],
        description: "Beautifully packed gift box with ribbon. Ready to surprise someone special.",
        inStock: true,
        badge: "New"
    },
    {
        id: 4,
        name: "Mini Crochet Bear",
        category: "plushies",
        price: 950,
        originalPrice: null,
        image: "images/products/keychain-1.svg",
        images: ["images/products/keychain-1.svg"],
        colors: ["#FFDAB9", "#D8BFD8", "#FFF5E6"],
        description: "Tiny handmade crochet bear, soft and cuddly. Fits in your palm!",
        inStock: true,
        badge: null
    },
    {
        id: 5,
        name: "Personalized Name Keychain",
        category: "personalized",
        price: 650,
        originalPrice: null,
        image: "images/products/keychain-1.svg",
        images: ["images/products/keychain-1.svg"],
        colors: ["#FFB7CE", "#D8BFD8", "#FFDAB9", "#FFF5E6"],
        description: "Custom keychain with your name or initials. Choose your favorite pastel color.",
        inStock: true,
        badge: "Popular"
    },
    {
        id: 6,
        name: "Resin Flower Bookmark",
        category: "resin",
        price: 550,
        originalPrice: 650,
        image: "images/products/crochet-1.svg",
        images: ["images/products/crochet-1.svg"],
        colors: ["#FFF5E6", "#FFB7CE"],
        description: "Real pressed flowers in resin. A cute bookmark for your favorite reads.",
        inStock: true,
        badge: "Sale"
    },
    {
        id: 7,
        name: "Mini Flower Bouquet",
        category: "minibouquets",
        price: 750,
        originalPrice: null,
        image: "images/products/giftbox-1.svg",
        images: ["images/products/giftbox-1.svg"],
        colors: ["#FFB7CE", "#D8BFD8", "#FFDAB9"],
        description: "Tiny bouquet of handmade flowers. Perfect for gifting or desk decor.",
        inStock: true,
        badge: null
    },
    {
        id: 8,
        name: "Gift Hamper Set",
        category: "hampers",
        price: 3500,
        originalPrice: 4000,
        image: "images/products/giftbox-1.svg",
        images: ["images/products/giftbox-1.svg"],
        colors: ["#FFF5E6", "#FFB7CE"],
        description: "Complete gift hamper with keychain, bookmark, and cute accessories.",
        inStock: true,
        badge: "Sale"
    }
];

// Cart state
let cart = JSON.parse(localStorage.getItem('bloomies-cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('bloomies-wishlist')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    setupSearch();
    setupCategoryFilters();
    setupCartModal();
    setupCheckout();
    updateCartCount();
    updateWishlistCount();
});

// Render products to grid
function renderProducts(filter = 'all') {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    grid.innerHTML = '';

    const filtered = filter === 'all'
        ? products
        : products.filter(p => p.category === filter);

    filtered.forEach(product => {
        const isWishlisted = wishlist.includes(product.id);
        const discount = product.originalPrice
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;

        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ''}
                <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${product.id}">
                    <i class="fa-solid fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">
                    <span class="current">PKR ${product.price}</span>
                    ${product.originalPrice ? `<span class="original">PKR ${product.originalPrice}</span>` : ''}
                </div>
                <div class="product-actions">
                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                    <button class="quick-view" data-id="${product.id}"><i class="fa-solid fa-eye"></i></button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    // Re-attach event listeners after render
    attachProductListeners();
}

function attachProductListeners() {
    // Wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            toggleWishlist(id);
        });
    });

    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            addToCart(id);
        });
    });

    // Quick view
    document.querySelectorAll('.quick-view').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            openProductDetail(id);
        });
    });

    // Card click for detail
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = parseInt(card.querySelector('[data-id]').dataset.id);
            openProductDetail(id);
        });
    });
}

// Search
function setupSearch() {
    const searchBtn = document.getElementById('search-btn');
    const closeSearch = document.getElementById('close-search');
    const overlay = document.getElementById('search-overlay');
    const input = document.getElementById('search-input');

    if (!searchBtn || !overlay) return;

    searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        overlay.classList.add('active');
        input.focus();
    });

    closeSearch.addEventListener('click', () => {
        overlay.classList.remove('active');
    });

    input.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = products.filter(p =>
            p.name.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
        );
        renderFiltered(filtered);
    });
}

function renderFiltered(filteredProducts) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    grid.innerHTML = '';

    filteredProducts.forEach(product => {
        const isWishlisted = wishlist.includes(product.id);
        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${product.id}">
                    <i class="fa-solid fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">
                    <span class="current">PKR ${product.price}</span>
                </div>
                <div class="product-actions">
                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    attachProductListeners();
}

// Category filters
function setupCategoryFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderProducts(btn.dataset.filter);
        });
    });
}

// Cart functions
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    saveCart();
    updateCartCount();
    showNotification(`${product.name} added to cart!`);
    openCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.qty += change;
    if (item.qty <= 0) {
        removeFromCart(id);
    } else {
        saveCart();
        updateCartCount();
        renderCart();
    }
}

function saveCart() {
    localStorage.setItem('bloomies-cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const elements = document.querySelectorAll('.cart-count');
    elements.forEach(el => el.textContent = count);
}

function getCartTotal() {
    return cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.id);
        return product ? sum + (product.price * item.qty) : sum;
    }, 0);
}

// Wishlist functions
function toggleWishlist(id) {
    const index = wishlist.indexOf(id);
    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push(id);
    }
    localStorage.setItem('bloomies-wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    renderProducts();
}

function updateWishlistCount() {
    const elements = document.querySelectorAll('.wishlist-count');
    elements.forEach(el => el.textContent = wishlist.length);
}

// Cart Modal
function setupCartModal() {
    const cartBtn = document.getElementById('cart-btn');
    const closeCart = document.getElementById('close-cart');
    const overlay = document.getElementById('cart-overlay');
    const modal = document.getElementById('cart-modal');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (!cartBtn || !modal) return;

    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openCart();
    });

    closeCart.addEventListener('click', closeCartModal);
    overlay.addEventListener('click', closeCartModal);

    checkoutBtn.addEventListener('click', () => {
        closeCartModal();
        openCheckout();
    });
}

function openCart() {
    const modal = document.getElementById('cart-modal');
    const overlay = document.getElementById('cart-overlay');
    const empty = document.getElementById('cart-empty');
    const itemsContainer = document.getElementById('cart-items');

    if (cart.length === 0) {
        empty.style.display = 'block';
        itemsContainer.style.display = 'none';
    } else {
        empty.style.display = 'none';
        itemsContainer.style.display = 'block';
        renderCart();
    }

    modal.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCartModal() {
    const modal = document.getElementById('cart-modal');
    const overlay = document.getElementById('cart-overlay');
    modal.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (!container) return;

    container.innerHTML = '';

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="cart-item-info">
                <h4>${product.name}</h4>
                <div class="cart-item-price">PKR ${product.price}</div>
                <div class="cart-qty">
                    <button class="qty-btn" data-id="${product.id}" data-change="-1">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" data-id="${product.id}" data-change="1">+</button>
                </div>
            </div>
            <button class="remove-item" data-id="${product.id}"><i class="fa-solid fa-trash"></i></button>
        `;
        container.appendChild(cartItem);
    });

    // Attach cart item listeners
    container.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const change = parseInt(btn.dataset.change);
            updateQuantity(id, change);
        });
    });

    container.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            removeFromCart(id);
        });
    });

    if (totalEl) {
        totalEl.textContent = `PKR ${getCartTotal()}`;
    }
}

// Notification
function showNotification(message) {
    const notif = document.getElementById('notification');
    const msg = document.getElementById('notification-message');
    if (!notif) return;

    msg.textContent = message;
    notif.classList.add('show');

    setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}

// Product Detail Modal
function openProductDetail(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    document.getElementById('product-detail-name').textContent = product.name;
    document.getElementById('product-detail-price').textContent = `PKR ${product.price}`;
    document.getElementById('product-detail-desc').textContent = product.description;
    document.getElementById('product-main-image').innerHTML = `<img src="${product.image}" alt="${product.name}">`;

    // Color options
    const colorContainer = document.getElementById('product-colors');
    colorContainer.innerHTML = '';
    product.colors.forEach(color => {
        const div = document.createElement('div');
        div.className = 'color-option';
        div.style.backgroundColor = color;
        div.dataset.color = color;
        colorContainer.appendChild(div);
    });

    const modal = document.getElementById('product-modal');
    const overlay = document.getElementById('product-overlay');
    modal.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Close listeners
    document.getElementById('close-product').onclick = closeProductModal;
    document.getElementById('product-overlay').onclick = closeProductModal;

    // Add to cart from detail
    const addBtn = document.getElementById('product-add-to-cart');
    addBtn.onclick = () => {
        addToCart(id);
        closeProductModal();
    };

    // WhatsApp from detail
    document.getElementById('product-whatsapp').onclick = () => {
        const msg = `Hi ShopBloomies! I want to order: ${product.name} (PKR ${product.price})`;
        const url = `https://wa.me/923000000000?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
    };
}

function closeProductModal() {
    document.getElementById('product-modal').classList.remove('active');
    document.getElementById('product-overlay').classList.remove('active');
    document.body.style.overflow = '';
}

// Checkout
function setupCheckout() {
    const form = document.getElementById('checkout-form');
    const codBtn = document.getElementById('cod-btn');
    const onlineBtn = document.getElementById('online-btn');
    const whatsappBtn = document.getElementById('whatsapp-btn');
    const closeCheckout = document.getElementById('close-checkout');
    const overlay = document.getElementById('checkout-overlay');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            placeOrder('cod');
        });
    }

    if (codBtn) codBtn.addEventListener('click', () => placeOrder('cod'));
    if (onlineBtn) onlineBtn.addEventListener('click', () => placeOrder('online'));
    if (whatsappBtn) whatsappBtn.addEventListener('click', orderWhatsApp);
    if (closeCheckout) closeCheckout.addEventListener('click', closeCheckoutModal);
    if (overlay) overlay.addEventListener('click', closeCheckoutModal);
}

function openCheckout() {
    const modal = document.getElementById('checkout-modal');
    const overlay = document.getElementById('checkout-overlay');
    renderCheckoutItems();
    modal.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCheckoutModal() {
    document.getElementById('checkout-modal').classList.remove('active');
    document.getElementById('checkout-overlay').classList.remove('active');
    document.body.style.overflow = '';
}

function renderCheckoutItems() {
    const container = document.getElementById('checkout-items');
    const totalEl = document.getElementById('checkout-total');
    if (!container) return;

    container.innerHTML = '';

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return;

        const div = document.createElement('div');
        div.className = 'checkout-item';
        div.innerHTML = `
            <div class="checkout-item-image"><img src="${product.image}" alt="${product.name}"></div>
            <div class="checkout-item-info">
                <div>${product.name} x${item.qty}</div>
                <div>PKR ${product.price * item.qty}</div>
            </div>
        `;
        container.appendChild(div);
    });

    if (totalEl) {
        totalEl.textContent = `PKR ${getCartTotal()}`;
    }
}

function placeOrder(method) {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }

    const form = document.getElementById('checkout-form');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const orderData = {
        items: [...cart],
        total: getCartTotal(),
        method: method,
        date: new Date().toISOString(),
        formData: new FormData(form)
    };

    // Save order to localStorage (demo)
    const orders = JSON.parse(localStorage.getItem('bloomies-orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('bloomies-orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    saveCart();
    updateCartCount();

    closeCheckoutModal();
    showNotification(method === 'cod'
        ? 'Order placed! We will contact you via WhatsApp.'
        : 'Payment initiated. Check your phone for instructions.');

    // WhatsApp redirect for COD
    if (method === 'cod') {
        setTimeout(() => {
            const msg = `New Order from ShopBloomies.pk\nTotal: PKR ${getCartTotal()}\nMethod: Cash on Delivery`;
            window.open(`https://wa.me/923000000000?text=${encodeURIComponent(msg)}`, '_blank');
        }, 1000);
    }
}

function orderWhatsApp() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }

    let msg = `Hi ShopBloomies! I want to order:\n`;
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        msg += `- ${product.name} x${item.qty} = PKR ${product.price * item.qty}\n`;
    });
    msg += `\nTotal: PKR ${getCartTotal()}`;

    window.open(`https://wa.me/923000000000?text=${encodeURIComponent(msg)}`, '_blank');
}