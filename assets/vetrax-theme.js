document.addEventListener('DOMContentLoaded', function () {
  initProductGallery();
  initVariantButtons();
  initStickyCart();
  initQuickAddForms();
  initMobileMenu();
});

function initProductGallery() {
  var mainImage = document.getElementById('vetrax-gallery-main');
  var thumbButtons = document.querySelectorAll('[data-gallery-image]');
  if (!mainImage || !thumbButtons.length) return;

  thumbButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var imageSrc = button.getAttribute('data-gallery-image');
      if (imageSrc) {
        mainImage.src = imageSrc;
        thumbButtons.forEach(function (btn) { btn.classList.remove('is-active'); });
        button.classList.add('is-active');
      }
    });
  });
}

function initVariantButtons() {
  var variantJson = document.getElementById('vetrax-product-variants');
  if (!variantJson) return;
  var variants = JSON.parse(variantJson.textContent || '[]');
  var optionButtons = document.querySelectorAll('.vetrax-option-button');
  var variantInput = document.getElementById('vetrax-product-variant-id');
  var addButton = document.querySelector('.vetrax-add-to-cart');

  if (!optionButtons.length || !variantInput) return;

  optionButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var optionIndex = button.getAttribute('data-option-index');
      var optionValue = button.getAttribute('data-option-value');
      if (optionIndex === null || optionValue === null) return;

      optionButtons.forEach(function (btn) {
        if (btn.getAttribute('data-option-index') === optionIndex) {
          btn.classList.remove('is-active');
        }
      });
      button.classList.add('is-active');

      var selectedValues = [];
      var optionCounts = Array.from(new Set(Array.from(optionButtons).map(function (btn) {
        return btn.getAttribute('data-option-index');
      })));
      optionCounts.sort(function (a, b) { return a - b; });
      optionCounts.forEach(function (index) {
        var selected = document.querySelector('.vetrax-option-button[data-option-index="' + index + '"].is-active');
        selectedValues.push(selected ? selected.getAttribute('data-option-value') : '');
      });

      var matching = variants.find(function (variant) {
        return selectedValues.every(function (value, index) {
          return variant.options[index] === value;
        });
      });

      if (matching) {
        variantInput.value = matching.id;
        if (addButton) {
          addButton.disabled = !matching.available;
          addButton.textContent = matching.available ? 'In winkelwagen' : 'Uitverkocht';
        }
      }
    });
  });
}

function initStickyCart() {
  var sticky = document.getElementById('vetrax-sticky-add-to-cart');
  var form = document.getElementById('vetrax-product-form-native');
  var stickyButton = document.querySelector('[data-sticky-add-to-cart]');
  if (!sticky || !form) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (window.innerWidth < 900) {
        if (!entry.isIntersecting) {
          sticky.classList.add('is-visible');
          sticky.setAttribute('aria-hidden', 'false');
        } else {
          sticky.classList.remove('is-visible');
          sticky.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -75% 0px' });

  observer.observe(form);

  if (stickyButton) {
    stickyButton.addEventListener('click', function () {
      if (typeof form.requestSubmit === 'function') {
        form.requestSubmit();
      } else {
        form.submit();
      }
    });
  }
}

function initQuickAddForms() {
  var quickAddForms = document.querySelectorAll('.vetrax-quick-add-form');
  if (!quickAddForms.length) return;

  quickAddForms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      var data = new FormData(form);

      fetch('/cart/add', {
        method: 'POST',
        body: data,
        credentials: 'same-origin'
      }).then(function (response) {
        if (response.ok) {
          alert('Product toegevoegd aan winkelwagen.');
        } else {
          alert('Kon het product niet toevoegen. Probeer het opnieuw.');
        }
      }).catch(function () {
        alert('Er is een fout opgetreden.');
      }).finally(function () {
        if (submitButton) submitButton.disabled = false;
      });
    });
  });
}

function initMobileMenu() {
  var toggle = document.querySelector('.vetrax-header__toggle');
  var closeButton = document.querySelector('.vetrax-header__close');
  var mobileMenu = document.getElementById('vetrax-mobile-menu');
  if (!toggle || !mobileMenu || !closeButton) return;

  function setMenu(open) {
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('vetrax-no-scroll', open);
  }

  toggle.addEventListener('click', function () {
    setMenu(!mobileMenu.classList.contains('is-open'));
  });

  closeButton.addEventListener('click', function () {
    setMenu(false);
  });
}
