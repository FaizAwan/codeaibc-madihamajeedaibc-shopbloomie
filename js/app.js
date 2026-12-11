/* =========================================================
   ShopBloomies.pk - Shared UI behaviour
   Toasts, cart badge, wishlist hearts, page fade-in,
   WhatsApp button and a tiny skeleton helper.
   Loaded on every page after js/store.js.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Toast notifications ---------- */
  function ensureToastRoot() {
    var root = document.getElementById("toast-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "toast-root";
      document.body.appendChild(root);
    }
    return root;
  }

  function toast(message, type) {
    var root = ensureToastRoot();
    var el = document.createElement("div");
    el.className = "toast " + (type || "info");
    el.setAttribute("role", "status");
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity 0.3s, transform 0.3s";
      el.style.opacity = "0";
      el.style.transform = "translateX(30px)";
      setTimeout(function () { el.remove(); }, 320);
    }, 2800);
  }

  /* ---------- Cart badge in the header ---------- */
  function updateCartBadge() {
    if (!window.Store) return;
    var count = window.Store.cartCount();
    var links = document.querySelectorAll('a[href="cart.html"]');
    links.forEach(function (link) {
      var badge = link.querySelector(".cart-count");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "cart-count badge";
        badge.style.marginLeft = "6px";
        link.appendChild(badge);
      }
      badge.textContent = count;
      badge.style.display = count > 0 ? "inline-flex" : "none";
    });
  }

  /* ---------- Wishlist hearts ----------
     Any element with [data-wishlist-id] toggles the product id. */
  function syncWishlistButtons() {
    if (!window.Store) return;
    var list = window.Store.getWishlist();
    document.querySelectorAll("[data-wishlist-id]").forEach(function (btn) {
      var id = btn.getAttribute("data-wishlist-id");
      var active = list.indexOf(id) !== -1;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.textContent = active ? "♥" : "♡";
    });
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-wishlist-id]");
    if (!btn || !window.Store) return;
    event.preventDefault();
    var id = btn.getAttribute("data-wishlist-id");
    var list = window.Store.getWishlist();
    var idx = list.indexOf(id);
    if (idx === -1) {
      list.push(id);
      toast("Added to your wishlist 💖", "success");
    } else {
      list.splice(idx, 1);
      toast("Removed from wishlist", "info");
    }
    window.Store.setWishlist(list);
    syncWishlistButtons();
  });

  /* ---------- WhatsApp floating button ---------- */
  function addWhatsAppButton() {
    if (document.querySelector(".whatsapp-float")) return;
    var a = document.createElement("a");
    a.className = "whatsapp-float";
    a.href = "https://wa.me/923000000000?text=Hi%20ShopBloomies!";
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Chat with us on WhatsApp");
    a.textContent = "💬";
    document.body.appendChild(a);
  }

  /* ---------- Page-level helpers ---------- */
  function showSkeletons(container, count) {
    if (!container) return;
    container.innerHTML = "";
    for (var i = 0; i < (count || 4); i++) {
      var box = document.createElement("div");
      box.className = "skeleton";
      box.style.height = "260px";
      container.appendChild(box);
    }
  }

  function init() {
    addWhatsAppButton();
    updateCartBadge();
    syncWishlistButtons();
  }

  document.addEventListener("sb:store-changed", function () {
    updateCartBadge();
    syncWishlistButtons();
  });

  window.ShopBloomies = {
    toast: toast,
    showSkeletons: showSkeletons,
    refresh: init
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();