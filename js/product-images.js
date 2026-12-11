/*
 * ShopBloomies product image engine.
 * Fills product <img> tags with an image (uploaded photo first, then a
 * category placeholder). Does NOT change layout, colours or buttons.
 *
 * Usage on a page (after js/store.js):
 *   <img data-product="PRODUCT_ID" alt="">
 *   <img data-category="Birthday Gift Hampers" alt="">
 * Any <img> inside a .product-card / .category-card / .gift-card with an empty
 * or placeholder src is also filled automatically.
 */
(function () {
  "use strict";

  // Exactly the 17 category names used by the store.
  var PALETTES = {
    "Handmade Keychains":     { bg: "#F8DDE8", accent: "#D98EAD", icon: "key" },
    "Crochet Keychains":      { bg: "#F4C6D7", accent: "#C96A8F", icon: "yarn" },
    "Resin Keychains":        { bg: "#E8DDF8", accent: "#9C7BC7", icon: "drop" },
    "Customized Bouquets":    { bg: "#FFF0F5", accent: "#D98EAD", icon: "bouquet" },
    "Money Bouquets":         { bg: "#F3EFD9", accent: "#B9A25A", icon: "bouquet" },
    "Flower Bouquets":        { bg: "#FCE4EC", accent: "#E27BA0", icon: "flower" },
    "Crochet Flowers":        { bg: "#FFF3E6", accent: "#E8A87C", icon: "flower" },
    "Chocolate Bouquets":     { bg: "#F5E6DA", accent: "#A9745B", icon: "chocolate" },
    "Birthday Gift Hampers":  { bg: "#FFF9D6", accent: "#E6B800", icon: "gift" },
    "Anniversary Gifts":      { bg: "#FBE3EC", accent: "#C2185B", icon: "heart" },
    "Customized Gift Boxes":  { bg: "#EDE4F7", accent: "#8E6BBF", icon: "box" },
    "Cute Accessories":       { bg: "#E6F4F1", accent: "#4FA89A", icon: "sparkle" },
    "Personalized Mugs":      { bg: "#EAF1FB", accent: "#5B8BD0", icon: "mug" },
    "Couple Gifts":           { bg: "#FDE7E7", accent: "#D9606B", icon: "heart" },
    "Friendship Gifts":       { bg: "#E9F7E6", accent: "#6BAF5E", icon: "star" },
    "Mini Surprise Gifts":    { bg: "#F1E8FB", accent: "#A679D6", icon: "sparkle" },
    "Custom Gift Bundles":    { bg: "#FFF4EC", accent: "#E0875A", icon: "gift" }
  };

  var FALLBACK = { bg: "#FFF9F5", accent: "#D98EAD", icon: "sparkle" };
  var warned = {};
  var ICONS = {
    key:   '<circle cx="90" cy="90" r="22" fill="none" stroke="ACC" stroke-width="8"/><path d="M106 106 L160 160 M140 140 l14 -2 M150 150 l12 -12" stroke="ACC" stroke-width="8" stroke-linecap="round"/>',
    yarn:  '<circle cx="120" cy="120" r="56" fill="ACC" opacity=".25"/><path d="M80 100 q40 -40 80 0 q-40 40 -80 0 M70 140 q50 30 100 -20" fill="none" stroke="ACC" stroke-width="6" stroke-linecap="round"/>',
    drop:  '<path d="M120 60 C150 100 170 125 170 150 A50 50 0 0 1 70 150 C70 125 90 100 120 60Z" fill="ACC" opacity=".55"/>',
    bouquet:'<circle cx="95" cy="95" r="26" fill="ACC" opacity=".8"/><circle cx="145" cy="95" r="26" fill="ACC" opacity=".6"/><circle cx="120" cy="130" r="30" fill="ACC" opacity=".9"/><path d="M120 160 V200" stroke="ACC" stroke-width="6"/>',
    flower:'<g fill="ACC" opacity=".75"><circle cx="120" cy="90" r="22"/><circle cx="150" cy="120" r="22"/><circle cx="120" cy="150" r="22"/><circle cx="90" cy="120" r="22"/></g><circle cx="120" cy="120" r="14" fill="#FFF9F5"/>',
    chocolate:'<rect x="80" y="80" width="80" height="80" rx="10" fill="ACC" opacity=".7"/><path d="M80 120 H160 M120 80 V160" stroke="#FFF9F5" stroke-width="4"/>',
    gift:  '<rect x="80" y="100" width="80" height="70" rx="6" fill="ACC" opacity=".75"/><rect x="76" y="86" width="88" height="16" rx="4" fill="ACC"/><path d="M120 86 V170" stroke="#FFF9F5" stroke-width="6"/>',
    heart: '<path d="M120 170 C80 140 70 110 90 95 C105 85 118 95 120 105 C122 95 135 85 150 95 C170 110 160 140 120 170Z" fill="ACC" opacity=".8"/>',
    box:   '<rect x="78" y="92" width="84" height="64" rx="6" fill="ACC" opacity=".7"/><path d="M78 92 L120 70 L162 92" fill="none" stroke="ACC" stroke-width="5"/><path d="M120 92 V156" stroke="#FFF9F5" stroke-width="5"/>',
    sparkle:'<path d="M120 60 L128 112 L180 120 L128 128 L120 180 L112 128 L60 120 L112 112Z" fill="ACC" opacity=".75"/>',
    mug:   '<rect x="84" y="90" width="64" height="76" rx="8" fill="ACC" opacity=".75"/><path d="M148 110 q22 0 22 20 q0 20 -22 20" fill="none" stroke="ACC" stroke-width="7"/>',
    star:  '<path d="M120 62 L134 102 L176 104 L142 128 L154 170 L120 146 L86 170 L98 128 L64 104 L106 102Z" fill="ACC" opacity=".75"/>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function paletteFor(category) {
    if (PALETTES[category]) return PALETTES[category];
    if (!warned[category]) {
      warned[category] = true;
      console.warn("[product-images] Unknown category, using fallback: " + category);
    }
    return FALLBACK;
  }

  function categoryImage(category) {
    var p = paletteFor(category);
    var art = (ICONS[p.icon] || ICONS.sparkle).split("ACC").join(p.accent);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">' +
      '<rect width="240" height="240" fill="' + p.bg + '"/>' +
      '<circle cx="30" cy="30" r="40" fill="#FFF9F5" opacity=".6"/>' +
      '<circle cx="215" cy="210" r="50" fill="#E8DDF8" opacity=".6"/>' +
      art +
      '<text x="120" y="226" font-family="Poppins, sans-serif" font-size="11" text-anchor="middle" fill="#493B43">' +
      esc(category || "ShopBloomies") + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getProducts() {
    if (!window.Store || typeof window.Store.getProducts !== "function") {
      console.warn("[product-images] window.Store is not available yet.");
      return null;
    }
    return window.Store.getProducts() || [];
  }

  function productImage(product) {
    if (product && product.image && String(product.image).indexOf("data:") === 0) {
      return product.image;
    }
    if (product && product.image && /^(https?:)?\/\//.test(product.image) === false && product.image.indexOf("/") !== 0) {
      return product.image; // relative path supplied by the owner
    }
    return categoryImage(product ? product.category : "");
  }

  function findProduct(products, id) {
    for (var i = 0; i < products.length; i++) {
      if (String(products[i].id) === String(id)) return products[i];
    }
    return null;
  }

  function isPlaceholder(src) {
    return !src || src === "#" || src.indexOf("placeholder") !== -1;
  }

  function fill(root) {
    root = root || document;
    var products = getProducts();
    if (products === null) return false; // Store not ready; caller retries.

    var imgs = root.querySelectorAll("img[data-product], img[data-category]");
    var cardImgs = root.querySelectorAll(
      ".product-card img, .category-card img, .gift-card img"
    );
    var all = [];
    Array.prototype.forEach.call(imgs, function (i) { all.push(i); });
    Array.prototype.forEach.call(cardImgs, function (i) {
      if (all.indexOf(i) === -1 && isPlaceholder(i.getAttribute("src"))) all.push(i);
    });

    all.forEach(function (img, index) {
      var id = img.getAttribute("data-product");
      var category = img.getAttribute("data-category");
      var src;
      if (id) {
        var p = findProduct(products, id);
        src = productImage(p || { category: category || "" });
      } else if (category) {
        src = categoryImage(category);
      } else {
        return;
      }
      img.classList.add("product-img");
      img.setAttribute("alt", img.getAttribute("alt") || "Product image");
      // Lazy-load only below-the-fold product cards, never hero/header images.
      var inCard = img.closest(".product-card, .category-card, .gift-card");
      var isHero = img.closest("header, .hero, nav, .site-header");
      if (inCard && !isHero && index > 3) {
        img.setAttribute("loading", "lazy");
      }
      img.setAttribute("decoding", "async");
      if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    });
    return true;
  }

  function injectStyle() {
    if (document.getElementById("product-img-style")) return;
    var s = document.createElement("style");
    s.id = "product-img-style";
    s.textContent =
      "img.product-img{object-fit:cover;width:100%;height:100%;display:block;}";
    document.head.appendChild(s);
  }

  function observe() {
    if (!("MutationObserver" in window)) return;
    var pending = false;
    var mo = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        fill(document);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    injectStyle();
    fill(document);
    observe();
  }

  // Wait for window.Store (retry on load) instead of failing silently.
  function whenReady() {
    if (window.Store) return start();
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (window.Store) {
        clearInterval(timer);
        start();
      } else if (tries > 50) {
        clearInterval(timer);
        console.warn("[product-images] window.Store never loaded; check that js/store.js is included before js/product-images.js.");
      }
    }, 100);
  }

  window.ProductImages = {
    categoryImage: categoryImage,
    fill: fill,
    palettes: PALETTES
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", whenReady);
  } else {
    whenReady();
  }
})();