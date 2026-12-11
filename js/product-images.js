/* ShopBloomie product image engine
   Fills product and category images with pastel SVG placeholders.
   Uploaded product photos (stored by the admin) take priority.
   Load after js/store.js. */
(function () {
  "use strict";

  var CATEGORY_PALETTES = {
    "Handmade Keychains": ["#F4C5D7", "#F8DCE8", "#D98EAD"],
    "Crochet Keychains": ["#E9DFFF", "#F8DCE8", "#B9A6E0"],
    "Resin Keychains": ["#F8DCE8", "#FFF9F4", "#E9DFFF"],
    "Customized Bouquets": ["#F4C5D7", "#FFF9F4", "#D98EAD"],
    "Money Bouquets": ["#FFF9F4", "#F8DCE8", "#C9B48A"],
    "Flower Bouquets": ["#F8DCE8", "#E9DFFF", "#D98EAD"],
    "Crochet Flowers": ["#E9DFFF", "#FFF9F4", "#B9A6E0"],
    "Chocolate Bouquets": ["#F4C5D7", "#FFF9F4", "#8A6A5A"],
    "Birthday Gift Hampers": ["#F8DCE8", "#E9DFFF", "#D98EAD"],
    "Anniversary Gifts": ["#E9DFFF", "#F4C5D7", "#493943"],
    "Customized Gift Boxes": ["#FFF9F4", "#F4C5D7", "#D98EAD"],
    "Cute Accessories": ["#F8DCE8", "#FFF9F4", "#B9A6E0"],
    "Personalized Mugs": ["#E9DFFF", "#FFF9F4", "#D98EAD"],
    "Couple Gifts": ["#F4C5D7", "#E9DFFF", "#493943"],
    "Friendship Gifts": ["#F8DCE8", "#E9DFFF", "#B9A6E0"],
    "Mini Surprise Gifts": ["#FFF9F4", "#F8DCE8", "#D98EAD"],
    "Custom Gift Bundles": ["#E9DFFF", "#F8DCE8", "#493943"]
  };
  var FALLBACK_PALETTE = ["#F8DCE8", "#FFF9F4", "#E9DFFF"];
  var PLACEHOLDER_HINTS = ["placeholder", "default", "no-image"];
  var warnedCategories = {};
  var started = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function paletteFor(category) {
    if (CATEGORY_PALETTES[category]) return CATEGORY_PALETTES[category];
    if (category && !warnedCategories[category]) {
      warnedCategories[category] = true;
      console.warn("[product-images] Unknown category, using fallback palette:", category);
    }
    return FALLBACK_PALETTE;
  }

  // Pastel SVG placeholder, unique per category and product id
  function categoryImage(category, label) {
    var p = paletteFor(category);
    var seed = String(label || category || "x").length;
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/>' +
      "</linearGradient></defs>" +
      '<rect width="600" height="600" fill="url(#g)"/>' +
      '<circle cx="' + (120 + (seed * 37) % 360) + '" cy="150" r="90" fill="' + p[2] + '" opacity=".35"/>' +
      '<circle cx="480" cy="' + (420 - (seed * 23) % 200) + '" r="130" fill="' + p[2] + '" opacity=".25"/>' +
      '<text x="300" y="300" text-anchor="middle" font-family="Playfair Display, serif" font-size="30" fill="#493943">' +
      esc(category || "ShopBloomie") + "</text>" +
      '<text x="300" y="345" text-anchor="middle" font-family="Poppins, sans-serif" font-size="18" fill="#493943" opacity=".7">ShopBloomie.pk</text>' +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getProducts() {
    if (!window.Store || typeof window.Store.getProducts !== "function") return null;
    try {
      return window.Store.getProducts() || [];
    } catch (e) {
      console.warn("[product-images] Could not read products from Store:", e);
      return null;
    }
  }

  function productImage(product) {
    if (product && product.image && typeof product.image === "string") return product.image;
    return categoryImage(product && product.category, product && product.id);
  }

  function findProduct(products, id) {
    for (var i = 0; i < products.length; i++) {
      if (String(products[i].id) === String(id)) return products[i];
    }
    return null;
  }

  function isPlaceholder(src) {
    if (!src) return true;
    var s = src.toLowerCase();
    for (var i = 0; i < PLACEHOLDER_HINTS.length; i++) {
      if (s.indexOf(PLACEHOLDER_HINTS[i]) !== -1) return true;
    }
    return false;
  }

  function fill(root) {
    root = root || document;
    var products = getProducts();
    if (products === null) {
      console.warn("[product-images] window.Store is missing; product images not filled. Load js/store.js first.");
      return;
    }
    var imgs = root.querySelectorAll("img[data-product], img[data-category]");
    imgs.forEach(function (img) {
      var pid = img.getAttribute("data-product");
      var cat = img.getAttribute("data-category");
      var product = pid ? findProduct(products, pid) : null;
      if (!product && pid) {
        console.warn("[product-images] Product not found:", pid);
      }
      var category = cat || (product && product.category);
      var src = product ? productImage(product) : categoryImage(category, pid);
      if (!isPlaceholder(img.getAttribute("src")) && img.getAttribute("src") === src) return;
      img.setAttribute("src", src);
      img.setAttribute("alt", (product && product.name) || category || "ShopBloomie gift");
      img.classList.add("product-img");
      // Lazy-load only below-the-fold product cards, never hero or header images
      if (img.closest(".product-card") && !img.closest("header, .hero")) {
        img.setAttribute("loading", "lazy");
      }
    });
    // Category tiles with no explicit image
    root.querySelectorAll(".category-card img:not([data-category]):not([data-product])").forEach(function (img) {
      var title = img.closest(".category-card") && img.closest(".category-card").getAttribute("data-category");
      if (!title) return;
      img.setAttribute("src", categoryImage(title));
      img.classList.add("product-img");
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
    if (started) return;
    started = true;
    injectStyle();
    fill(document);
    observe();
  }

  function whenReady() {
    if (window.Store) {
      start();
      return;
    }
    console.warn("[product-images] window.Store not found yet; retrying on load.");
    window.addEventListener("load", function () {
      if (window.Store) start();
      else console.warn("[product-images] window.Store is still missing after load. Check the js/store.js script tag.");
    });
  }

  window.ProductImages = { fill: fill, categoryImage: categoryImage, productImage: productImage };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", whenReady);
  } else {
    whenReady();
  }
})();