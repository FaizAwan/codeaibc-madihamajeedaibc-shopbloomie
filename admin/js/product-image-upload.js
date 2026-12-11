/* ShopBloomies.pk - admin image upload helper
   Lets an admin pick a product photo; it is stored as a data URI on the
   product's "image" field in localStorage, and shown instantly in previews.
   Call ProductImageUpload.attach(inputEl, previewImgEl, onChange). */
(function () {
  "use strict";
  var MAX_BYTES = 1.5 * 1024 * 1024; // keep localStorage light

  function toDataUri(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
        return reject(new Error("Please choose a JPG, PNG, WEBP or GIF image."));
      }
      if (file.size > MAX_BYTES) {
        return reject(new Error("Image must be under 1.5 MB."));
      }
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("Could not read the file.")); };
      reader.readAsDataURL(file);
    });
  }

  function attach(input, preview, onChange) {
    if (!input) return;
    input.setAttribute("accept", "image/jpeg,image/png,image/webp,image/gif");
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      toDataUri(file).then(function (uri) {
        if (preview) preview.src = uri;
        if (typeof onChange === "function") onChange(uri);
        if (window.ShopBloomies && window.ShopBloomies.toast) {
          window.ShopBloomies.toast("Product image updated 🌸", "success");
        }
      }).catch(function (err) {
        if (window.ShopBloomies && window.ShopBloomies.toast) {
          window.ShopBloomies.toast(err.message, "error");
        }
        input.value = "";
      });
    });
  }

  // Replace a product's image in the store and refresh every filled image.
  function setProductImage(productId, dataUri) {
    if (!window.Store) return false;
    var products = window.Store.getProducts() || [];
    var p = products.find(function (x) { return String(x.id) === String(productId); });
    if (!p) return false;
    p.image = dataUri;
    window.Store.setProducts(products);
    if (window.ProductImages) window.ProductImages.fill(document);
    return true;
  }

  window.ProductImageUpload = { attach: attach, setProductImage: setProductImage, toDataUri: toDataUri };
})();