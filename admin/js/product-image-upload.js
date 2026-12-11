/* Admin product image upload helper.
   Usage on admin/index.html (after js/store.js, js/product-images.js):
     ProductImageUpload.attach(fileInput, previewImg, function (uri) { ... });
     ProductImageUpload.setProductImage(productId, uri);
   Stores the image on the product via Store.setProducts. */
(function () {
  "use strict";

  var MAX_BYTES = 1.5 * 1024 * 1024; // 1.5 MB limit for localStorage

  function notify(message, type) {
    // app.js provides ShopBloomies.toast on public pages; fall back to alert otherwise
    if (window.ShopBloomies && typeof window.ShopBloomies.toast === "function") {
      window.ShopBloomies.toast(message, type || "info");
    } else {
      console.log("[product-image-upload] " + message);
      if (type === "error") alert(message);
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

  function attach(input, preview, onReady) {
    if (!input) {
      console.warn("[product-image-upload] No file input given to attach().");
      return;
    }
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) {
        notify("Please choose an image file.", "error");
        input.value = "";
        return;
      }
      if (file.size > MAX_BYTES) {
        notify("Image is too large. Please use one under 1.5 MB.", "error");
        input.value = "";
        return;
      }
      toDataUri(file).then(function (uri) {
        if (preview) preview.setAttribute("src", uri);
        if (typeof onReady === "function") onReady(uri);
      }).catch(function () {
        notify("Could not read that image. Please try another.", "error");
      });
    });
  }

  // Saves the image on the product. Store.setProducts is confirmed in js/store.js.
  function setProductImage(productId, uri) {
    if (!window.Store) {
      notify("Store is not loaded. Include js/store.js first.", "error");
      return false;
    }
    var products = window.Store.getProducts() || [];
    var found = false;
    products = products.map(function (p) {
      if (String(p.id) === String(productId)) {
        found = true;
        return Object.assign({}, p, { image: uri });
      }
      return p;
    });
    if (!found) {
      notify("Product not found.", "error");
      return false;
    }
    window.Store.setProducts(products);
    if (window.ProductImages && typeof window.ProductImages.fill === "function") {
      window.ProductImages.fill(document);
    }
    notify("Product image saved.", "success");
    return true;
  }

  window.ProductImageUpload = { attach: attach, setProductImage: setProductImage };
})();