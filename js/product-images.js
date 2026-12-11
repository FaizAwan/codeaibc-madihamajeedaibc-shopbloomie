/* ShopBloomies.pk - product image helper
   Provides an aesthetic illustrated image for every category and product,
   supports admin-uploaded photos, and fills any <img> marked with
   data-product="ID" or data-category="NAME". Does not change styling. */
(function () {
  "use strict";

  // Pastel palettes per category so every category looks distinct.
  var PALETTES = {
    "Handmade Keychains":      { bg: "#F8DDE8", accent: "#D98EAD", ink: "#7A4B66", icon: "key" },
    "Crochet Keychains":       { bg: "#FBE7EF", accent: "#E7A6C2", ink: "#7A4B66", icon: "yarn" },
    "Resin Keychains":         { bg: "#E8DDF8", accent: "#B9A3E3", ink: "#4E3C7A", icon: "gem" },
    "Customized Bouquets":     { bg: "#F4C6D7", accent: "#D98EAD", ink: "#6B3B57", icon: "bouquet" },
    "Money Bouquets":          { bg: "#F1F3E4", accent: "#B7C79A", ink: "#4D5B37", icon: "bill" },
    "Flower Bouquets":         { bg: "#FFF0F5", accent: "#F28CB1", ink: "#7A3E5C", icon: "flower" },
    "Crochet Flowers":         { bg: "#FFF4E9", accent: "#F3B89A", ink: "#7A4B3A", icon: "petal" },
    "Chocolate Bouquets":      { bg: "#F5E6DF", accent: "#B97A62", ink: "#5C3B2F", icon: "choco" },
    "Birthday Gifts":          { bg: "#E3F0FB", accent: "#8EB8E0", ink: "#3D5C7A", icon: "cake" },
    "Anniversary Gifts":       { bg: "#FBE3E3", accent: "#E08C8C", ink: "#7A3B3B", icon: "heart" },
    "Customized Hampers":      { bg: "#EAF4E6", accent: "#9CC69A", ink: "#3F6A3C", icon: "box" },
    "Gift Boxes":              { bg: "#F3E8FA", accent: "#C7A3DE", ink: "#5C3D7A", icon: "box" },
    "Cute Accessories":        { bg: "#FDF1F6", accent: "#E9A1C1", ink: "#7A4B66", icon: "sparkle" },
    "Personalized Mugs":       { bg: "#E9F1FA", accent: "#9DB9D9", ink: "#3D5470", icon: "mug" },
    "Couple Gifts":            { bg: "#FFE9EE", accent: "#E47C9E", ink: "#7A3B57", icon: "hearts" },
    "Friendship Gifts":        { bg: "#FFF6DF", accent: "#E8C27A", ink: "#7A5E2A", icon: "star" },
    "Mini Surprise Gifts":     { bg: "#F0E9FB", accent: "#A98FD6", ink: "#4E3C7A", icon: "gift" },
    "Custom Gift Bundles":     { bg: "#FBEFF5", accent: "#D98EAD", ink: "#6B3B57", icon: "bundle" }
  };
  var DEFAULT_PALETTE = { bg: "#FFF9F5", accent: "#D98EAD", ink: "#493B43", icon: "flower" };

  // Simple decorative motifs drawn in SVG (no external files needed).
  var ICONS = {
    key: '<circle cx="0" cy="-30" r="14" fill="none" stroke="{a}" stroke-width="6"/><rect x="-4" y="-16" width="8" height="54" rx="4" fill="{a}"/><rect x="4" y="22" width="16" height="7" rx="3" fill="{a}"/><rect x="4" y="32" width="12" height="7" rx="3" fill="{a}"/>',
    yarn: '<circle cx="0" cy="0" r="34" fill="{a}" opacity=".35"/><path d="M-30 -10 Q0 -40 30 -10 T-30 20" fill="none" stroke="{a}" stroke-width="5"/><path d="M-26 8 Q0 -22 26 8 T-26 30" fill="none" stroke="{a}" stroke-width="5"/>',
    gem: '<polygon points="0,-34 30,-10 18,30 -18,30 -30,-10" fill="{a}" opacity=".8"/><polygon points="0,-34 -12,-10 0,30 12,-10" fill="#fff" opacity=".45"/>',
    bouquet: '<circle cx="-18" cy="-12" r="14" fill="{a}"/><circle cx="18" cy="-12" r="14" fill="{a}"/><circle cx="0" cy="-26" r="14" fill="{a}" opacity=".8"/><path d="M0 0 L0 36" stroke="{ink}" stroke-width="4"/><path d="M0 22 Q-14 14 -16 28 Q-4 30 0 22" fill="{ink}" opacity=".6"/>',
    bill: '<rect x="-34" y="-18" width="68" height="36" rx="6" fill="{a}" opacity=".6"/><circle cx="0" cy="0" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle cx="-24" cy="0" r="3" fill="#fff"/><circle cx="24" cy="0" r="3" fill="#fff"/>',
    flower: '<g>' + [0,72,144,216,288].map(function (r) { return '<ellipse cx="0" cy="-16" rx="12" ry="18" fill="{a}" transform="rotate(' + r + ')"/>'; }).join('') + '</g><circle r="8" fill="#fff"/>',
    petal: '<g>' + [0,60,120,180,240,300].map(function (r) { return '<ellipse cx="0" cy="-14" rx="9" ry="16" fill="{a}" transform="rotate(' + r + ')"/>'; }).join('') + '</g><circle r="6" fill="{ink}"/>',
    choco: '<rect x="-28" y="-20" width="56" height="40" rx="6" fill="{a}"/><path d="M-28 0 H28 M-10 -20 V20 M10 -20 V20" stroke="#fff" stroke-width="2" opacity=".6"/>',
    cake: '<rect x="-26" y="-4" width="52" height="30" rx="4" fill="{a}"/><rect x="-26" y="-12" width="52" height="10" rx="4" fill="#fff" opacity=".8"/><path d="M-4 -12 V-24" stroke="{ink}" stroke-width="3"/><circle cx="-4" cy="-28" r="4" fill="#F2C94C"/>',
    heart: '<path d="M0 22 C-40 -6 -18 -34 0 -14 C18 -34 40 -6 0 22Z" fill="{a}"/>',
    box: '<rect x="-30" y="-18" width="60" height="42" rx="4" fill="{a}"/><rect x="-4" y="-18" width="8" height="42" fill="#fff" opacity=".7"/><path d="M-30 -18 Q-12 -34 0 -18 Q12 -34 30 -18" fill="none" stroke="{ink}" stroke-width="3"/>',
    sparkle: '<path d="M0 -30 L6 -6 L30 0 L6 6 L0 30 L-6 6 L-30 0 L-6 -6Z" fill="{a}"/><circle cx="26" cy="-22" r="4" fill="{a}"/>',
    mug: '<rect x="-24" y="-22" width="40" height="44" rx="6" fill="{a}"/><path d="M16 -10 Q34 -10 34 6 Q34 20 16 16" fill="none" stroke="{a}" stroke-width="6"/>',
    hearts: '<path d="M-14 0 C-34 -16 -20 -34 -14 -22 C-8 -34 6 -16 -14 0Z" fill="{a}"/><path d="M14 10 C-6 -6 8 -24 14 -12 C20 -24 34 -6 14 10Z" fill="{ink}" opacity=".5"/>',
    star: '<polygon points="0,-30 8,-10 30,-10 12,4 18,26 0,14 -18,26 -12,4 -30,-10 -8,-10" fill="{a}"/>',
    gift: '<rect x="-26" y="-6" width="52" height="34" rx="4" fill="{a}"/><rect x="-30" y="-16" width="60" height="12" rx="3" fill="{a}" opacity=".85"/><rect x="-4" y="-16" width="8" height="44" fill="#fff" opacity=".7"/>',
    bundle: '<rect x="-30" y="-14" width="26" height="30" rx="4" fill="{a}"/><rect x="-2" y="-22" width="26" height="36" rx="4" fill="{ink}" opacity=".5"/><rect x="-16" y="4" width="26" height="22" rx="4" fill="{a}" opacity=".8"/>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Build an SVG data URI for a category (unique per category, consistent 4:5 ratio).
  function categoryImage(category) {
    var p = PALETTES[category] || DEFAULT_PALETTE;
    var icon = ICONS[p.icon] || ICONS.flower;
    var body = icon.split("{a}").join(p.accent).split("{ink}").join(p.ink);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#FFF9F5"/><stop offset="1" stop-color="' + p.bg + '"/></linearGradient></defs>' +
      '<rect width="400" height="500" fill="url(#g)"/>' +
      '<circle cx="70" cy="80" r="90" fill="' + p.accent + '" opacity=".12"/>' +
      '<circle cx="340" cy="420" r="120" fill="' + p.accent + '" opacity=".12"/>' +
      '<g transform="translate(200 230) scale(3.2)">' + body + '</g>' +
      '<text x="200" y="440" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="' + p.ink + '">' + esc(category) + '</text>' +
      '<text x="200" y="466" text-anchor="middle" font-family="Georgia, serif" font-size="14" letter-spacing="3" fill="' + p.ink + '" opacity=".7">SHOPBLOOMIES.PK</text>' +
      '</svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // Resolve the image for a product: admin upload first, then category art.
  function productImage(product) {
    if (!product) return categoryImage("");
    if (product.image && typeof product.image === "string") return product.image;
    if (Array.isArray(product.images) && product.images.length && product.images[0]) return product.images[0];
    return categoryImage(product.category);
  }

  function getProducts() {
    try {
      if (window.Store && typeof window.Store.getProducts === "function") return window.Store.getProducts() || [];
    } catch (e) { /* ignore */ }
    return [];
  }

  // Fill every <img data-product="ID"> and <img data-category="NAME">.
  function fill(root) {
    root = root || document;
    var products = getProducts();
    root.querySelectorAll("img[data-product]").forEach(function (img) {
      var id = img.getAttribute("data-product");
      var prod = products.find(function (p) { return String(p.id) === String(id); });
      img.src = productImage(prod || { category: img.getAttribute("data-category") });
      img.alt = (prod && prod.name) ? prod.name : "ShopBloomies product";
      img.loading = "lazy";
      img.decoding = "async";
    });
    root.querySelectorAll("img[data-category]:not([data-product])").forEach(function (img) {
      img.src = categoryImage(img.getAttribute("data-category"));
      img.alt = img.getAttribute("data-category");
      img.loading = "lazy";
      img.decoding = "async";
    });
  }

  window.ProductImages = {
    categoryImage: categoryImage,
    productImage: productImage,
    fill: fill,
    categories: Object.keys(PALETTES)
  };

  document.addEventListener("DOMContentLoaded", function () { fill(document); });
})();