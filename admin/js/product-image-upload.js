/*
 * Admin helper: upload a product photo, store it on the product, and refresh previews.
 * Requires js/store.js (Store.getProducts / Store.setProducts - confirmed in store.js lines 48-49).
 * Toast is optional: used only if window.ShopBloomies.toast exists.
 */
(function () {
  "use strict";

  var MAX_BYTES = 1.5 * 1024 * 1024;

  function notify(message, type) {
    if (window.ShopBloomies && typeof window.ShopBloomies.toast === "function") {
      window.ShopBloomies.toast(message, type);
    } else {
      console[type === "error" ? "error" : "log"]("[ShopBloomies] " + message);
    }
  }

  function toDataUri(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(file);
    });
  }

  // Attach to a file input + preview <img>. onChange receives the data URI.
  function attach(input, preview, onChange) {
    if (!input) {
      console.warn("[ShopBloomies] Upload input not found.");
      return;
    }
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
        notify("Please choose a JPG, PNG, WEBP or GIF image.", "error");
        input.value = "";
        return;
      }
      if (file.size > MAX_BYTES) {
        notify("Image is too large (max 1.5 MB). Please compress it.", "error");
        input.value = "";
        return;
      }
      toDataUri(file).then(function (uri) {
        if (preview) {
          preview.src = uri;
          preview.classList.add("product-img");
        }
        if (typeof onChange === "function") onChange(uri);
      }).catch(function () {
        notify("Could not read that image. Please try another file.", "error");
      });
    });
  }

  // Save an uploaded image onto a product in localStorage via Store.
  function setProductImage(productId, uri) {
    if (!window.Store) {
      console.warn("[ShopBloomies] window.Store missing; image not saved.");
      return false;
    }
    var products = window.Store.getProducts() || [];
    var changed = false;
    products.forEach(function (p) {
      if (String(p.id) === String(productId)) {
        p.image = uri;
        changed = true;
      }
    });
    if (!changed) {
      console.warn("[ShopBloomies] Product not found: " + productId);
      return false;
    }
    window.Store.setProducts(products);
    if (window.ProductImages) window.ProductImages.fill(document);
    notify("Product photo saved.", "success");
    return true;
  }

  window.ProductImageUpload = {
    attach: attach,
    setProductImage: setProductImage,
    toDataUri: toDataUri
  };
})();