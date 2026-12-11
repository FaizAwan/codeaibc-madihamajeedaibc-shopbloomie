/*
 * Admin product photo upload helper.
 * Requires js/store.js (Store.getProducts / Store.setProducts) and
 * js/product-images.js (ProductImages.fill). js/app.js is optional.
 */
(function () {
  "use strict";

  var MAX_BYTES = 1.5 * 1024 * 1024; // 1.5 MB cap for localStorage safety

  function notify(message, type) {
    if (window.ShopBloomies && typeof window.ShopBloomies.toast === "function") {
      window.ShopBloomies.toast(message, type || "info");
    } else {
      console[type === "error" ? "error" : "log"]("[upload] " + message);
    }
  }

  function toDataUri(file) {
    return new Promise(function (resolve, reject) {
      if (!file || file.type.indexOf("image/") !== 0) {
        return reject(new Error("Please choose an image file."));
      }
      if (file.size > MAX_BYTES) {
        return reject(new Error("Image is larger than 1.5 MB. Please compress it first."));
      }
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("Could not read the file.")); };
      reader.readAsDataURL(file);
    });
  }

  // Attach a file input + preview. onChange receives the data URI.
  function attach(input, preview, onChange) {
    if (!input) return;
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      toDataUri(file).then(function (uri) {
        if (preview) {
          preview.src = uri;
          preview.classList.add("product-img");
        }
        if (typeof onChange === "function") onChange(uri);
        notify("Photo ready. Save the product to publish it.", "success");
      }).catch(function (err) {
        notify(err.message, "error");
        input.value = "";
      });
    });
  }

  // Store the uploaded image on a product, then re-fill image slots.
  function setProductImage(productId, uri) {
    if (!window.Store || typeof window.Store.getProducts !== "function") {
      notify("Store is not loaded; photo was not saved.", "error");
      return false;
    }
    if (typeof window.Store.setProducts !== "function") {
      notify("Store.setProducts is missing in js/store.js.", "error");
      return false;
    }
    var products = window.Store.getProducts() || [];
    var found = false;
    products.forEach(function (p) {
      if (String(p.id) === String(productId)) {
        p.image = uri;
        found = true;
      }
    });
    if (!found) {
      notify("Product not found.", "error");
      return false;
    }
    try {
      window.Store.setProducts(products);
    } catch (e) {
      notify("Photo too large to save in this browser.", "error");
      return false;
    }
    if (window.ProductImages && typeof window.ProductImages.fill === "function") {
      window.ProductImages.fill(document);
    }
    notify("Product photo saved.", "success");
    return true;
  }

  window.ProductImageUpload = {
    attach: attach,
    setProductImage: setProductImage
  };
})();