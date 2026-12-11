/* ShopBloomie product image engine.
   Fills empty or placeholder <img> tags with category-based artwork,
   waits for window.Store, and watches the DOM for late-rendered cards. */
(function () {
  'use strict';

  var CATEGORIES = [
    'Handmade Keychains', 'Crochet Keychains', 'Resin Keychains', 'Customized Keychains',
    'Flower Bouquets', 'Crochet Flower Bouquets', 'Money Bouquets', 'Chocolate Bouquets',
    'Birthday Hampers', 'Anniversary Gifts', 'Gift Boxes', 'Customized Hampers',
    'Cute Accessories', 'Personalized Mugs', 'Couple Gifts', 'Friendship Gifts',
    'Mini Surprise Gifts', 'Custom Gift Bundles'
  ];

  var PALETTES = {
    'Handmade Keychains': ['#F8DCE8', '#D98EAD'],
    'Crochet Keychains': ['#F4C5D7', '#493943'],
    'Resin Keychains': ['#E9DFFF', '#D98EAD'],
    'Customized Keychains': ['#FFF9F4', '#D98EAD'],
    'Flower Bouquets': ['#F8DCE8', '#E9DFFF'],
    'Crochet Flower Bouquets': ['#FFF9F4', '#F4C5D7'],
    'Money Bouquets': ['#E9DFFF', '#FFF9F4'],
    'Chocolate Bouquets': ['#F8DCE8', '#493943'],
    'Birthday Hampers': ['#F4C5D7', '#E9DFFF'],
    'Anniversary Gifts': ['#F8DCE8', '#D98EAD'],
    'Gift Boxes': ['#FFF9F4', '#E9DFFF'],
    'Customized Hampers': ['#F4C5D7', '#FFF9F4'],
    'Cute Accessories': ['#E9DFFF', '#F4C5D7'],
    'Personalized Mugs': ['#FFF9F4', '#493943'],
    'Couple Gifts': ['#F8DCE8', '#E9DFFF'],
    'Friendship Gifts': ['#F4C5D7', '#D98EAD'],
    'Mini Surprise Gifts': ['#E9DFFF', '#D98EAD'],
    'Custom Gift Bundles': ['#FFF9F4', '#F8DCE8']
  };

  var FALLBACK_PALETTE = ['#F8DCE8', '#D98EAD'];
  var warnedCategories = {};
  var observer = null;
  var filling = false;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function paletteFor(category) {
    if (PALETTES[category]) return PALETTES[category];
    if (!warnedCategories[category]) {
      warnedCategories[category] = true;
      console.warn('[ProductImages] Unknown category "' + category + '". Using fallback palette. Expected one of the 18 ShopBloomie categories.');
    }
    return FALLBACK_PALETTE;
  }

  // Simple deterministic hash: sum of char codes weighted by position.
  function hashString(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h += str.charCodeAt(i) * (i + 1);
    }
    return h;
  }

  function categoryImage(category, productId) {
    var p = paletteFor(category);
    var seed = hashString(String(productId || '') + '|' + String(category || ''));
    var cx1 = 60 + (seed % 60);
    var cy1 = 50 + (seed % 40);
    var cx2 = 280 - (seed % 60);
    var cy2 = 240 - (seed % 40);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="400" height="300" fill="url(#g)"/>' +
      '<circle cx="' + cx1 + '" cy="' + cy1 + '" r="34" fill="#FFF9F4" opacity=".45"/>' +
      '<circle cx="' + cx2 + '" cy="' + cy2 + '" r="22" fill="#FFF9F4" opacity=".35"/>' +
      '<text x="200" y="165" text-anchor="middle" font-family="Playfair Display, serif" font-size="22" fill="#493943">' +
      esc(category || 'ShopBloomie') + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function getProducts() {
    if (!window.Store || typeof window.Store.getProducts !== 'function') return [];
    return window.Store.getProducts() || [];
  }

  function productImage(product) {
    if (product && product.image) return product.image;
    return categoryImage(product && product.category, product && product.id);
  }

  function findProduct(id) {
    var list = getProducts();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return list[i];
    }
    return null;
  }

  function isPlaceholder(src) {
    return !src || src === '#' || /placeholder|\.svg\?$/i.test(src);
  }

  // Locate category tiles. Verified selectors: .category-card (graph).
  // If a page uses different markup the warning below points the student to it.
  function categoryTiles() {
    var tiles = document.querySelectorAll('.category-card');
    if (!tiles.length) {
      console.warn('[ProductImages] No .category-card tiles found on this page. Category images were not applied.');
    }
    return tiles;
  }

  function fill(root) {
    if (filling) return;
    if (!window.Store) {
      console.warn('[ProductImages] window.Store is missing. Include js/store.js before js/product-images.js.');
      return;
    }
    filling = true;
    if (observer) observer.disconnect();
    try {
      var scope = root || document;

      scope.querySelectorAll('img[data-product]').forEach(function (img) {
        var product = findProduct(img.getAttribute('data-product'));
        if (!product) return;
        var src = img.getAttribute('src');
        if (isPlaceholder(src) || src === null) {
          img.setAttribute('src', productImage(product));
        }
        img.alt = img.alt || product.name || 'Product';
        img.classList.add('product-img');
        if (!img.hasAttribute('loading') && img.closest('.product-card')) {
          img.setAttribute('loading', 'lazy');
        }
      });

      categoryTiles().forEach(function (tile) {
        var img = tile.querySelector('img');
        if (!img) return;
        var category = tile.getAttribute('data-category') || (tile.querySelector('h3, h4') || {}).textContent;
        if (!category) return;
        category = category.trim();
        var src = img.getAttribute('src');
        if (isPlaceholder(src) || src === null) {
          img.setAttribute('src', categoryImage(category, ''));
        }
        img.classList.add('product-img');
      });
    } finally {
      filling = false;
      if (observer) observeRoot();
    }
  }

  function injectStyle() {
    if (document.getElementById('product-img-style')) return;
    var style = document.createElement('style');
    style.id = 'product-img-style';
    style.textContent = 'img.product-img{object-fit:cover;width:100%;height:100%;}';
    document.head.appendChild(style);
  }

  // Watch for late-rendered cards. Ignore attribute-only changes on img
  // elements (src, alt, loading, class), which fill() itself produces.
  function observeRoot() {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function observe() {
    if (!window.MutationObserver) return;
    observer = new MutationObserver(function (mutations) {
      var relevant = mutations.some(function (m) {
        return m.type === 'childList' && m.addedNodes.length > 0;
      });
      if (relevant) fill(document);
    });
    observeRoot();
  }

  function start() {
    injectStyle();
    fill(document);
    observe();
  }

  function whenReady() {
    if (window.Store) {
      start();
    } else {
      console.warn('[ProductImages] Waiting for window.Store...');
      window.addEventListener('load', function () {
        if (window.Store) start();
        else console.warn('[ProductImages] window.Store still missing after load. Check js/store.js is loaded before this script.');
      });
    }
  }

  window.ProductImages = { fill: fill, categoryImage: categoryImage, CATEGORIES: CATEGORIES };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', whenReady);
  } else {
    whenReady();
  }
})();