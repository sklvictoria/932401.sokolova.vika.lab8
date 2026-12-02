const API_URL = '/api/products';
const CAT_URL = '/api/categories';
const LIMIT = 8;

const state = {
    page: 1,
    total: 0,
    favoritesOnly: false,
    favorites: new Set(JSON.parse(localStorage.getItem('roomstore_fav') || '[]')),
    cart: 0
};

// Связь названия товара из БД с файлами картинок 
const IMG_MAP = {
    'Cloud Seat': 'images/armchair.jpg',
    'Arc Lamp': 'images/lamp.jpg',
    'Pebble Table': 'images/table.jpg',
    'Ocean Vase': 'images/vase.jpg',
    'Velvet Box': 'images/box.jpg',
    'Aroma Set': 'images/candles.jpg',
    'Morning Cup': 'images/cup.jpg',
    'Time Keeper': 'images/watch.jpg'
};

document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadProducts();
    setupUI();
    updateCounters();
});

async function loadCategories() {
    try {
        const res = await fetch(CAT_URL);
        const categories = await res.json();
        for (const cat of categories) {
            const opt1 = new Option(cat.name, cat.id);
            document.getElementById('categorySelect').appendChild(opt1);
            document.getElementById('newCategory').appendChild(new Option(cat.name, cat.id));
        }
    } catch (e) {
        console.error('Ошибка загрузки категорий:', e);
    }
}

async function loadProducts() {
    const grid = document.getElementById('productGrid');
    const params = new URLSearchParams({
        limit: LIMIT,
        offset: (state.page - 1) * LIMIT
    });

    const search = document.getElementById('searchInput').value.trim();
    const categoryId = document.getElementById('categorySelect').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;

    if (search) params.set('search', search);
    if (categoryId) params.set('categoryId', categoryId);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);

    try {
        const res = await fetch(`${API_URL}?${params}`);
        if (!res.ok) throw new Error('Ошибка сервера');
        const data = await res.json();

        let items = data.items;
        if (state.favoritesOnly) {
            items = items.filter(p => state.favorites.has(p.id));
        }

        renderProducts(items);
        state.total = data.total;
        updatePagination();
    } catch (e) {
        grid.textContent = 'Не удалось загрузить товары. Проверьте, запущен ли сервер.';
    }
}

function renderProducts(products) {
    const grid = document.getElementById('productGrid');
    grid.textContent = '';

    if (products.length === 0) {
        grid.textContent = 'Товары не найдены.';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('article');
        card.className = 'card';

        // Фото + бейджи
        const imgWrap = document.createElement('div');
        imgWrap.className = 'card-img-wrapper';

        const img = document.createElement('img');
        img.src = IMG_MAP[product.name] || '';
        img.alt = product.name;
        img.loading = 'lazy';
        imgWrap.appendChild(img);

        const stockBadge = document.createElement('span');
        stockBadge.className = 'stock-badge' + (product.stock < 5 ? ' low' : '');
        stockBadge.textContent = `${product.stock} шт.`;
        imgWrap.appendChild(stockBadge);

        const favBtn = document.createElement('button');
        favBtn.className = 'fav-btn';
        favBtn.setAttribute('aria-label', 'В избранное');
        favBtn.textContent = state.favorites.has(product.id) ? '♥' : '♡';
        favBtn.addEventListener('click', () => toggleFav(product.id, favBtn));
        imgWrap.appendChild(favBtn);

        // Инфо
        const info = document.createElement('div');
        info.className = 'card-info';

        const title = document.createElement('h3');
        title.className = 'card-title';
        title.textContent = product.name;

        const category = document.createElement('div');
        category.className = 'card-category';
        category.textContent = product.category_name || 'Без категории';

        const price = document.createElement('div');
        price.className = 'card-price';
        price.textContent = `$${product.price}`;

        const cartBtn = document.createElement('button');
        cartBtn.className = 'add-to-cart-btn';
        cartBtn.setAttribute('aria-label', 'Добавить в корзину');
        cartBtn.addEventListener('click', () => {
            state.cart++;
            updateCounters();
        });

        info.append(title, category, price, cartBtn);
        card.append(imgWrap, info);
        grid.appendChild(card);
    });
}

function toggleFav(id, btn) {
    if (state.favorites.has(id)) {
        state.favorites.delete(id);
        btn.textContent = '♡';
    } else {
        state.favorites.add(id);
        btn.textContent = '♥';
    }
    localStorage.setItem('roomstore_fav', JSON.stringify([...state.favorites]));
    updateCounters();
    if (state.favoritesOnly) loadProducts();
}

function updateCounters() {
    document.getElementById('favCount').textContent = state.favorites.size;
}


function updatePagination() {
    const totalPages = Math.max(1, Math.ceil(state.total / LIMIT));
    document.getElementById('pageInfo').textContent =
        `Страница ${state.page} из ${totalPages}`;
    document.getElementById('prevPage').disabled = state.page <= 1;
    document.getElementById('nextPage').disabled = state.page >= totalPages;
}

function setupUI() {
    let searchTimer;
    document.getElementById('searchInput').addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => { state.page = 1; loadProducts(); }, 400);
    });

    // Фильтры
    document.getElementById('applyFilters').addEventListener('click', () => {
        state.page = 1;
        loadProducts();
    });

    document.getElementById('resetFilters').addEventListener('click', () => {
        document.getElementById('categorySelect').value = '';
        document.getElementById('minPrice').value = '';
        document.getElementById('maxPrice').value = '';
        state.page = 1;
        loadProducts();
    });

    // Пагинация
    document.getElementById('prevPage').addEventListener('click', () => {
        if (state.page > 1) { state.page--; loadProducts(); }
    });
    document.getElementById('nextPage').addEventListener('click', () => {
        state.page++; loadProducts();
    });

    // Режим избранного
    const favToggle = document.getElementById('favToggle');
    favToggle.addEventListener('click', () => {
        state.favoritesOnly = !state.favoritesOnly;
        favToggle.classList.toggle('active', state.favoritesOnly);
        state.page = 1;
        loadProducts();
    });

    // Модалка
    const modal = document.getElementById('productModal');
    document.getElementById('openModalBtn').addEventListener('click', () => {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
    });
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }

    // Добавление товара
    document.getElementById('addProductForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById('newName').value.trim(),
            description: document.getElementById('newDescription').value.trim(),
            price: parseFloat(document.getElementById('newPrice').value),
            stock: parseInt(document.getElementById('newStock').value, 10),
            category_id: parseInt(document.getElementById('newCategory').value, 10)
        };

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.status === 400) throw new Error('Проверьте данные: цена и остаток должны быть ≥ 0');
            if (res.status === 409) throw new Error('Товар с таким названием уже есть');
            if (!res.ok) throw new Error('Ошибка сервера');

            e.target.reset();
            closeModal();
            state.page = 1;
            loadProducts();
        } catch (err) {
            alert(err.message);
        }
    });
}