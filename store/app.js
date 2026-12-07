(() => {
  'use strict';

  const CATEGORY_LABELS = {
    electronics: 'إلكترونيات',
    home: 'المنزل',
    beauty: 'الجمال',
    fashion: 'الأزياء'
  };
  const featuredGrid = document.querySelector('#featured-grid');
  const productsGrid = document.querySelector('#products-grid');
  const searchInput = document.querySelector('#product-search');
  const filterButtons = [...document.querySelectorAll('.filter-button')];
  const resultCount = document.querySelector('#result-count');
  const emptyState = document.querySelector('#empty-state');
  let products = [];
  let selectedCategory = 'all';

  function createProductCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';

    const imageWrap = document.createElement('div');
    imageWrap.className = 'product-image-wrap';
    const image = document.createElement('img');
    image.className = 'product-image';
    image.src = product.image;
    image.alt = product.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    imageWrap.append(image);

    const category = document.createElement('span');
    category.className = 'category-tag';
    category.textContent = CATEGORY_LABELS[product.category] || product.category;
    imageWrap.append(category);

    if (product.featured) {
      const featured = document.createElement('span');
      featured.className = 'featured-tag';
      featured.textContent = 'الأكثر مبيعًا';
      imageWrap.append(featured);
    }

    const info = document.createElement('div');
    info.className = 'product-info';
    const title = document.createElement('h3');
    title.className = 'product-title';
    title.textContent = product.title;

    const bottom = document.createElement('div');
    bottom.className = 'product-bottom';
    const label = document.createElement('span');
    label.className = 'price-label';
    label.textContent = 'السعر يبدأ من';
    const price = document.createElement('span');
    price.className = 'product-price';
    price.textContent = product.price;
    bottom.append(label, price);

    const link = document.createElement('a');
    link.className = 'buy-button';
    link.href = product.affiliateUrl;
    link.target = '_blank';
    link.rel = 'sponsored nofollow noopener';
    link.setAttribute('aria-label', `اشتري ${product.title} من AliExpress، يفتح في نافذة جديدة`);
    link.append(document.createTextNode('اشتري من AliExpress'));
    const icon = document.createElement('span');
    icon.className = 'external-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '↗';
    link.append(icon);

    info.append(title, bottom, link);
    card.append(imageWrap, info);
    return card;
  }

  function renderFeatured() {
    featuredGrid.replaceChildren();
    const featuredProducts = products.filter(product => product.featured);
    if (!featuredProducts.length) {
      featuredGrid.innerHTML = '<p class="status-message">ستظهر المنتجات المميزة هنا قريبًا.</p>';
      return;
    }
    featuredGrid.append(...featuredProducts.map(createProductCard));
  }

  function renderProducts() {
    const searchTerm = searchInput.value.trim().toLocaleLowerCase('ar');
    const filtered = products.filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = product.title.toLocaleLowerCase('ar').includes(searchTerm);
      return matchesCategory && matchesSearch;
    });
    productsGrid.replaceChildren();
    productsGrid.append(...filtered.map(createProductCard));
    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'منتج' : 'منتجات'}`;
    emptyState.hidden = filtered.length !== 0;
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.category;
      filterButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderProducts();
    });
  });

  searchInput.addEventListener('input', renderProducts);
  document.querySelector('#current-year').textContent = new Date().getFullYear();

  fetch('./products.json')
    .then(response => {
      if (!response.ok) throw new Error('تعذر تحميل ملف المنتجات');
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data)) throw new Error('تنسيق المنتجات غير صحيح');
      products = data;
      renderFeatured();
      renderProducts();
    })
    .catch(() => {
      const message = 'تعذر تحميل المنتجات حاليًا. يرجى المحاولة مرة أخرى لاحقًا.';
      featuredGrid.innerHTML = `<p class="status-message">${message}</p>`;
      productsGrid.innerHTML = `<p class="status-message">${message}</p>`;
      resultCount.textContent = '';
    });
})();
