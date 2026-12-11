/*
 * ShopBloomies product image helper.
 * Standalone: does NOT modify js/app.js or any existing page script.
 * Pages opt in by adding data-product="<id>" or data-category="<name>" to <img> tags.
 * Uploaded admin photos (product.image) take priority over placeholder art.
 */
(function () {
  "use strict";

  var CATEGORY_KEYS = [
    "Handmade Keychains",
    "Crochet Keychains",
    "Resin Keychains",
    "Customized Bouquets",
    "Money Bouquets",
    "Flower Bouquets",
    "Crochet Flowers",
    "Chocolate Bouquets",
    "Birthday Gift Hampers",
    "Anniversary Gifts",
    "Customized Gift Boxes",
    "Cute Accessories",
    "Personalized Mugs",
    "Couple Gifts",
    "Friendship Gifts",
    "Mini Surprise Gifts",
    "Custom Gift Bundles"
  ];

  var PALETTES = {
    "Handmade Keychains": ["#F8DDE8", "#D98EAD"],
    "Crochet Keychains": ["#FDEBF2", "#E8A9C4"],
    "Resin Keychains": ["#E8DDF8", "#B79BD9"],
    "Customized Bouquets": ["#FFF9F5", "#F4C6D7"],
    "Money Bouquets": ["#EFF6EC", "#A9CFA0"],
    "Flower Bouquets": ["#F8DDE8", "#E58FB0"],
    "Crochet Flowers": ["#FFF0F6", "#D98EAD"],
    "Chocolate Bouquets": ["#F3E6DC", "#B07A5A"],
    "Birthday Gift Hampers": ["#FFF2D9", "#F0B6A0"],
    "Anniversary Gifts": ["#F3E7F5", "#C48AB8"],
    "Customized Gift Boxes": ["#E6F0FA", "#9CB8D9"],
    "Cute Accessories": ["#FDF1F6", "#E9A6C6"],
    "Personalized Mugs": ["#F0F4FA", "#8FA9C9"],
    "Couple Gifts": ["#FBE9EE", "#D7798F"],
    "Friendship Gifts": ["#EEF7F2", "#89B89D"],
    "Mini Surprise Gifts": ["#F7EEFB", "#B28AD1"],
    "Custom Gift Bundles": ["#FFF9F5", "#E0A3B8"]
  };

  var FALLBACK_PALETTE = ["#FFF9F5", "#D98EAD"];
  var warnedCategories = {};

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function paletteFor(category) {
    if (PALETTES[category]) return PALETTES[category];
    if (!warnedCategories[category]) {
      warnedCategories[category] = true;
      console.warn("[ShopBloomies] No image palette for category: " + category + ". Using fallback.");
    }
    return FALLBACK_PALETTE;
  }

  // Soft pastel placeholder card with a simple floral/ribbon motif. Not a photograph.
  function categoryImage(category) {
    var p = paletteFor(category);
    var label = esc(category || "ShopBloomies");
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/>' +
      "</linearGradient></defs>" +
      '<rect width="800" height="600" fill="url(#g)"/>' +
      '<g fill="#FFF9F5" opacity=".55">' +
      '<circle cx="120" cy="110" r="46"/><circle cx="680" cy="470" r="60"/><circle cx="640" cy="120" r="26"/>' +
      "</g>" +
      '<g fill="none" stroke="#FFF9F5" stroke-width="6" stroke-linecap="round" opacity=".8">' +
      '<path d="M380 300 C 300 220, 260 330, 380 360 C 500 330, 460 220, 380 300 Z"/>' +
      '<path d="M380 300 L 380 430"/></g>' +
      '<text x="400" y="495" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#493B43">' + label + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getProducts() {
    if (window.Store && typeof window.Store.getProducts === "function") {
      return window.Store.getProducts() || [];
    }
    return null;
  }

  function productImage(product) {
    if (product && product.image) return product.image;
    return categoryImage(product && product.category);
  }

  function findProduct(products, id) {
    for (var i = 0; i < products.length; i++) {
      if (String(products[i].id) === String(id)) return products[i];
    }
    return null;
  }

  function fill(root) {
    root = root || document;
    var imgs = root.querySelectorAll("img[data-product], img[data-category]");
    if (!imgs.length) return;

    var products = getProducts();
    if (products === null && root.querySelector("img[data-product]")) {
      console.warn("[ShopBloomies] window.Store is missing; product images cannot be matched. Is js/store.js loaded?");
    }

    imgs.forEach(function (img) {
      if (img.dataset.pimgFilled === "1") return;
      var src = null;
      var productId = img.getAttribute("data-product");
      var category = img.getAttribute("data-category");

      if (productId && products) {
        var product = findProduct(products, productId);
        if (product) {
          src = productImage(product);
          if (!img.alt && product.name) img.alt = product.name;
        } else {
          console.warn("[ShopBloomies] Unknown product id: " + productId);
        }
      } else if (category) {
        src = categoryImage(category);
      }

      if (src) {
        img.classList.add("product-img");
        img.src = src;
        img.dataset.pimgFilled = "1";
      }
    });
  }

  function injectStyle() {
    if (document.getElementById("product-img-style")) return;
    var style = document.createElement("style");
    style.id = "product-img-style";
    style.textContent = "img.product-img{object-fit:cover;width:100%;height:100%;display:block;}";
    document.head.appendChild(style);
  }

  function observe() {
    if (!("MutationObserver" in window)) return;
    var observer = new MutationObserver(function (mutations) {
      var needs = false;
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 1) needs = true;
        });
      });
      if (needs) fill(document);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    injectStyle();
    fill(document);
    observe();
  }

  // Wait for Store to exist (retry on load) rather than failing silently.
  function whenReady() {
    if (window.Store) {
      start();
    } else {
      window.addEventListener("load", function () {
        if (!window.Store) {
          console.warn("[ShopBloomies] window.Store not found after load. Product images will not be matched.");
        }
        start();
      });
    }
  }

  window.ProductImages = {
    fill: fill,
    categoryImage: categoryImage,
    productImage: productImage,
    CATEGORY_KEYS: CATEGORY_KEYS
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", whenReady);
  } else {
    whenReady();
  }
})();