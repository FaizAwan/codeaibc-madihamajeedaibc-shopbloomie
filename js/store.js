/* =========================================================
   ShopBloomies.pk - Store data layer (localStorage)
   Shared helpers used by every customer and admin page.
   Existing page scripts can call window.Store.* directly.
   ========================================================= */
(function () {
  "use strict";

  var KEYS = {
    cart: "sb_cart",
    wishlist: "sb_wishlist",
    products: "sb_products",
    orders: "sb_orders",
    user: "sb_user"
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.warn("[ShopBloomies] Could not read " + key, err);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn("[ShopBloomies] Could not save " + key, err);
    }
    document.dispatchEvent(new CustomEvent("sb:store-changed", { detail: { key: key } }));
  }

  var Store = {
    KEYS: KEYS,

    get: read,
    set: write,

    getCart: function () { return read(KEYS.cart, []); },
    setCart: function (items) { write(KEYS.cart, items); },

    getWishlist: function () { return read(KEYS.wishlist, []); },
    setWishlist: function (ids) { write(KEYS.wishlist, ids); },

    getProducts: function () { return read(KEYS.products, []); },
    setProducts: function (list) { write(KEYS.products, list); },

    getOrders: function () { return read(KEYS.orders, []); },
    setOrders: function (list) { write(KEYS.orders, list); },

    cartCount: function () {
      return this.getCart().reduce(function (sum, item) {
        return sum + (Number(item.qty) || 1);
      }, 0);
    },

    formatPKR: function (amount) {
      var n = Number(amount) || 0;
      return "Rs. " + n.toLocaleString("en-PK");
    }
  };

  window.Store = Store;
})();