/* Admin helper: upload a product photo, store it as a data URI, and refresh the card.
   Requires js/store.js. Optional: js/app.js (toast), js/product-images.js (refresh). */
(function () {
  'use strict';

  function notify(message, type) {
    if (window.ShopBloomies && typeof window.ShopBloomies.toast === 'function') {
      window.ShopBloomies.toast(message, type || 'success');
    } else {
      console[type === 'error' ? 'error' : 'log']('[ProductUpload] ' + message);
    }
  }

  function toDataUri(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) {
        reject(new Error('Please choose an image file (JPG, PNG or WebP).'));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('Image is larger than 5 MB. Please use a smaller photo.'));
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error('Could not read the file.')); };
      reader.readAsDataURL(file);
    });
  }

  // Store the image on the product and refresh cards on the page.
  function setProductImage(productId, dataUri) {
    if (!window.Store) {
      notify('Store is not loaded. Include js/store.js on this page.', 'error');
      return false;
    }
    var products = window.Store.getProducts() || [];
    var product = products.filter(function (p) { return String(p.id) === String(productId); })[0];
    if (!product) {
      notify('Product not found.', 'error');
      return false;
    }
    product.image = dataUri;
    try {
      window.Store.setProducts(products);
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        notify('Storage is full. Please use smaller images (under 500 KB each) and try again.', 'error');
      } else {
        notify('Could not save the image: ' + (err && err.message ? err.message : 'unknown error'), 'error');
      }
      return false;
    }

    if (window.ProductImages && typeof window.ProductImages.fill === 'function') {
      window.ProductImages.fill(document);
    } else {
      console.warn('[ProductUpload] window.ProductImages is missing. Include js/product-images.js on this admin page so product cards refresh.');
    }
    notify('Product image saved.', 'success');
    return true;
  }

  // Wire a file input to a preview element. onSaved(productId) is optional.
  function attach(inputEl, previewEl, productId, onSaved) {
    if (!inputEl) return;
    inputEl.addEventListener('change', function () {
      var file = inputEl.files && inputEl.files[0];
      toDataUri(file).then(function (uri) {
        if (previewEl) previewEl.src = uri;
        if (productId && setProductImage(productId, uri) && typeof onSaved === 'function') {
          onSaved(productId);
        }
      }).catch(function (err) {
        notify(err.message, 'error');
      });
    });
  }

  window.ProductUpload = { attach: attach, setProductImage: setProductImage };
})();