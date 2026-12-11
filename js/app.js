/* ShopBloomies.pk - shared site behaviour
   Toast notifications, cart badge, wishlist button state, WhatsApp button,
   skeleton loaders and product image filling. */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "923001234567";

  function ensureToastRoot() {
    var root = document.getElementById("toast-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "toast-root";
      root.className = "toast-root";
      document.body.appendChild(root);
    }
    return root;
  }

  function toast(message, type) {
    var root = ensureToastRoot();
    var el = document.createElement("div");
    el.className = "toast toast-" + (type || "info");
    el.setAttribute("role", "status");
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () { el.classList.add("toast-hide"); }, 2600);
    setTimeout(function () { el.remove(); }, 3000);
  }

  function updateCartBadge() {
    var count = window.Store ? window.Store.cartCount() : 0;
    document.querySelectorAll(".badge").forEach(function (b) {
      b.textContent = count;
      b.classList.toggle("is-empty", count === 0);
    });
  }

  function syncWishlistButtons() {
    if (!window.Store) return;
    var wish = window.Store.getWishlist() || [];
    document.querySelectorAll("[data-wishlist-id]").forEach(function (btn) {
      var on = wish.indexOf(btn.getAttribute("data-wishlist-id")) !== -1;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function addWhatsAppButton() {
    if (document.querySelector(".whatsapp-float")) return;
    var a = document.createElement("a");
    a.className = "whatsapp-float";
    a.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Hi ShopBloomies! 🌷");
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Chat with us on WhatsApp");
    a.textContent = "💬";
    document.body.appendChild(a);
  }

  function showSkeletons(container, count) {
    if (!container) return;
    container.innerHTML = "";
    for (var i = 0; i < (count || 4); i++) {
      var s = document.createElement("div");
      s.className = "skeleton";
      container.appendChild(s);
    }
  }

  function fillProductImages() {
    if (window.ProductImages) window.ProductImages.fill(document);
  }

  function init() {
    ensureToastRoot();
    addWhatsAppButton();
    updateCartBadge();
    syncWishlistButtons();
    fillProductImages();
  }

  // Let page scripts trigger a refresh after they change data.
  window.ShopBloomies = {
    toast: toast,
    updateCartBadge: updateCartBadge,
    syncWishlistButtons: syncWishlistButtons,
    refreshImages: fillProductImages,
    showSkeletons: showSkeletons
  };

  document.addEventListener("DOMContentLoaded", init);
})();