(function () {
'use strict';

// --- src/modules/theme.js ---
/**
 * Theme Switcher Module
 * Persists user light/dark mode preference in localStorage with system fallback.
 */
const THEME_STORAGE_KEY = 'site-theme';
function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

    document.documentElement.setAttribute('data-theme', initialTheme);

    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    function updateIcon(theme) {
        const icon = toggleBtn.querySelector('.theme-icon') || toggleBtn;
        if (theme === 'dark') {
            icon.textContent = '☀️';
            toggleBtn.setAttribute('title', 'Switch to Light Mode');
            toggleBtn.setAttribute('aria-label', 'Switch to Light Mode');
        } else {
            icon.textContent = '🌙';
            toggleBtn.setAttribute('title', 'Switch to Dark Mode');
            toggleBtn.setAttribute('aria-label', 'Switch to Dark Mode');
        }
    }

    updateIcon(initialTheme);

    toggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        updateIcon(nextTheme);
    });
}

// --- src/modules/router.js ---
/**
 * Client-Side Hash Router Module
 * Enables seamless SPA navigation across views without full page reloads,
 * preserves browser history (Back/Forward), updates document title, and syncs active nav state.
 */
const ROUTE_CONFIG = {
    '/': {
        viewId: 'view-home',
        title: 'Alex Rivera | Front-End Developer & Accessibility Specialist',
        navRoute: '/'
    },
    '/catalog': {
        viewId: 'view-catalog',
        title: 'Digital Store & UI Kits | Alex Rivera',
        navRoute: '/catalog'
    },
    '/weather': {
        viewId: 'view-weather',
        title: 'Weather Forecast | Alex Rivera',
        navRoute: '/weather'
    },
    '/tasks': {
        viewId: 'view-tasks',
        title: 'Task Manager | Alex Rivera',
        navRoute: '/tasks'
    },
    '/about': {
        viewId: 'view-about',
        title: 'About & Projects | Alex Rivera',
        navRoute: '/about'
    },
    '/contact': {
        viewId: 'view-contact',
        title: 'Contact | Alex Rivera',
        navRoute: '/contact'
    }
};
function normalizeRoute(hashValue) {
    const raw = (hashValue || '').replace(/^#/, '').trim();
    if (!raw || raw === '/' || raw === 'top' || raw === 'home') return '/';
    const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
    const cleanPath = withLeadingSlash.replace(/\/+$/, '') || '/';

    // Support legacy anchor links cleanly
    if (cleanPath === '/todo') return '/tasks';
    if (cleanPath === '/projects') return '/about';
    if (cleanPath === '/shop') return '/catalog';

    return ROUTE_CONFIG[cleanPath] ? cleanPath : '/404';
}
function navigateTo(routePath) {
    const targetHash = `#${routePath.startsWith('/') ? routePath : `/${routePath}`}`;
    if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
    } else {
        renderCurrentRoute();
    }
}
function renderCurrentRoute() {
    const path = normalizeRoute(window.location.hash);
    const views = document.querySelectorAll('[data-route-view]');
    const navLinks = document.querySelectorAll('[data-route-link]');
    const routeMeta = ROUTE_CONFIG[path];
    const targetViewId = routeMeta ? routeMeta.viewId : 'view-not-found';

    views.forEach(view => {
        const isActive = view.id === targetViewId;
        view.hidden = !isActive;
        view.classList.toggle('is-active-route', isActive);
    });

    navLinks.forEach(link => {
        const linkRoute = link.getAttribute('data-route-link');
        const isMatch = routeMeta && linkRoute === routeMeta.navRoute;
        if (isMatch) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    document.title = routeMeta
        ? routeMeta.title
        : 'Page Not Found | Alex Rivera';

    window.scrollTo({ top: 0, behavior: 'auto' });
}
function initRouter() {
    window.addEventListener('hashchange', renderCurrentRoute);

    // Intercept internal route links for instant SPA transitions
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-route-link]');
        if (!link) return;
        const route = link.getAttribute('data-route-link');
        if (!route) return;
        e.preventDefault();
        navigateTo(route);
    });

    renderCurrentRoute();
}

// --- src/modules/catalog.js ---
/**
 * E-Commerce Product Catalog & Shopping Cart Module
 * Supports search, category filtering, sorting, product quick-view, and persistent cart state.
 */
const CART_STORAGE_KEY = 'rivera_store_cart_v1';
const PRODUCTS = [
    {
        id: 'ui-kit-pro',
        title: 'Accessible UI Component Kit',
        category: 'UI Kits',
        price: 49,
        rating: 4.9,
        reviews: 128,
        badge: 'Bestseller',
        image: 'assets/images/project-1.svg',
        imageAlt: 'Accessible UI Component Kit preview',
        summary: '45+ WCAG 2.1 AA compliant vanilla JS & CSS primitives including focus-trapped modals, tabs, and comboboxes.',
        highlights: ['Zero framework dependencies', 'Full keyboard & screen reader support', 'Light & dark CSS token themes']
    },
    {
        id: 'ecom-grid-system',
        title: 'Fluid Commerce Grid System',
        category: 'Templates',
        price: 39,
        rating: 4.8,
        reviews: 94,
        badge: 'New',
        image: 'assets/images/project-2.svg',
        imageAlt: 'Fluid Commerce Grid System preview',
        summary: 'High-converting responsive storefront layouts built with modern CSS Grid, container queries, and subgrid.',
        highlights: ['Mobile-first checkout & cart templates', '99+ Lighthouse performance score', 'Modular SCSS & CSS variables']
    },
    {
        id: 'devflow-docs-theme',
        title: 'DevFlow Documentation Engine',
        category: 'Templates',
        price: 29,
        rating: 4.7,
        reviews: 76,
        badge: null,
        image: 'assets/images/project-3.svg',
        imageAlt: 'DevFlow Documentation Engine preview',
        summary: 'Keyboard-first static documentation template with instant client-side search and accessible code blocks.',
        highlights: ['J/K keyboard section navigation', 'Syntax-ready code snippets', 'Print & dark mode styles included']
    },
    {
        id: 'a11y-audit-toolkit',
        title: 'WCAG 2.2 Audit Checklist & Scripts',
        category: 'Tools',
        price: 24,
        rating: 5.0,
        reviews: 63,
        badge: 'Top Rated',
        image: 'assets/images/og-cover.svg',
        imageAlt: 'WCAG 2.2 Audit Checklist preview',
        summary: 'Actionable engineering checklist, automated contrast helpers, and remediation templates for product teams.',
        highlights: ['Covers Level A, AA & AAA criteria', 'Screen reader test scripts', 'Notion & Markdown formats']
    },
    {
        id: 'motion-safe-icons',
        title: 'VectorFlow UI Icon Set (320+ SVGs)',
        category: 'UI Kits',
        price: 19,
        rating: 4.8,
        reviews: 112,
        badge: null,
        image: 'assets/images/person-working.svg',
        imageAlt: 'VectorFlow UI Icon Set preview',
        summary: 'Pixel-aligned 24px SVG icon library optimized for inline embedding, CSS theming, and crisp scaling.',
        highlights: ['SVGO-optimized under 400B each', 'Consistent 1.75px stroke weight', 'Figma & inline SVG sprite ready']
    },
    {
        id: 'perf-handbook',
        title: 'Zero-Bloat Web Performance Playbook',
        category: 'Guides',
        price: 15,
        rating: 4.9,
        reviews: 81,
        badge: 'Essential',
        image: 'assets/images/avatar.svg',
        imageAlt: 'Web Performance Playbook cover',
        summary: 'Practical guide to asset minification, critical CSS, caching headers, and Core Web Vitals optimization.',
        highlights: ['Real-world bundle size benchmarks', 'Vercel & Netlify header recipes', 'Interactive audit worksheets']
    }
];
function filterAndSortProducts(products, { category = 'All', query = '', sort = 'featured' } = {}) {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = products.filter(item => {
        const matchesCategory = category === 'All' || item.category === category;
        const matchesQuery = !normalizedQuery ||
            item.title.toLowerCase().includes(normalizedQuery) ||
            item.summary.toLowerCase().includes(normalizedQuery) ||
            item.category.toLowerCase().includes(normalizedQuery);
        return matchesCategory && matchesQuery;
    });

    const sorted = [...filtered];
    if (sort === 'price-asc') {
        sorted.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
        sorted.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
        sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }

    return sorted;
}
function calculateCartTotals(cartItems, catalog = PRODUCTS) {
    let itemCount = 0;
    let subtotal = 0;

    cartItems.forEach(entry => {
        const product = catalog.find(p => p.id === entry.id);
        if (!product || entry.qty <= 0) return;
        itemCount += entry.qty;
        subtotal += product.price * entry.qty;
    });

    const discount = subtotal >= 80 ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
    const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

    return { itemCount, subtotal, discount, total };
}
function initCatalog() {
    const grid = document.getElementById('catalog-grid');
    const searchInput = document.getElementById('catalog-search');
    const categoryContainer = document.getElementById('catalog-categories');
    const sortSelect = document.getElementById('catalog-sort');
    const emptyState = document.getElementById('catalog-empty');
    const resultsCount = document.getElementById('catalog-results-count');

    const cartList = document.getElementById('cart-items-list');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartDiscount = document.getElementById('cart-discount');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('cart-checkout-btn');
    const clearCartBtn = document.getElementById('cart-clear-btn');
    const checkoutFeedback = document.getElementById('cart-feedback');
    const navCartBadge = document.getElementById('nav-cart-badge');

    if (!grid) return;

    let activeCategory = 'All';
    let searchQuery = '';
    let activeSort = 'featured';
    let cart = [];

    try {
        const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
        if (Array.isArray(saved)) cart = saved;
    } catch {
        cart = [];
    }

    function saveCart() {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }

    function addToCart(productId) {
        const existing = cart.find(item => item.id === productId);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id: productId, qty: 1 });
        }
        if (checkoutFeedback) checkoutFeedback.hidden = true;
        saveCart();
        renderCart();
        renderProducts();
    }

    function updateCartQty(productId, delta) {
        const existing = cart.find(item => item.id === productId);
        if (!existing) return;
        existing.qty += delta;
        if (existing.qty <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
        saveCart();
        renderCart();
        renderProducts();
    }

    function renderCart() {
        const { itemCount, subtotal, discount, total } = calculateCartTotals(cart);

        if (navCartBadge) {
            navCartBadge.textContent = String(itemCount);
            navCartBadge.hidden = itemCount === 0;
        }

        if (!cartList) return;
        cartList.innerHTML = '';

        if (cart.length === 0) {
            if (cartEmpty) cartEmpty.hidden = false;
            if (checkoutBtn) checkoutBtn.disabled = true;
            if (clearCartBtn) clearCartBtn.hidden = true;
        } else {
            if (cartEmpty) cartEmpty.hidden = true;
            if (checkoutBtn) checkoutBtn.disabled = false;
            if (clearCartBtn) clearCartBtn.hidden = false;

            cart.forEach(entry => {
                const product = PRODUCTS.find(p => p.id === entry.id);
                if (!product) return;

                const li = document.createElement('li');
                li.className = 'cart-item';

                const info = document.createElement('div');
                info.className = 'cart-item-info';

                const title = document.createElement('strong');
                title.textContent = product.title;

                const price = document.createElement('span');
                price.className = 'cart-item-price';
                price.textContent = `$${product.price} × ${entry.qty} = $${product.price * entry.qty}`;

                info.append(title, price);

                const controls = document.createElement('div');
                controls.className = 'cart-qty-controls';

                const decBtn = document.createElement('button');
                decBtn.type = 'button';
                decBtn.className = 'qty-btn';
                decBtn.textContent = '−';
                decBtn.setAttribute('aria-label', `Decrease quantity of ${product.title}`);
                decBtn.addEventListener('click', () => updateCartQty(product.id, -1));

                const qtySpan = document.createElement('span');
                qtySpan.className = 'qty-value';
                qtySpan.textContent = String(entry.qty);

                const incBtn = document.createElement('button');
                incBtn.type = 'button';
                incBtn.className = 'qty-btn';
                incBtn.textContent = '+';
                incBtn.setAttribute('aria-label', `Increase quantity of ${product.title}`);
                incBtn.addEventListener('click', () => updateCartQty(product.id, 1));

                controls.append(decBtn, qtySpan, incBtn);
                li.append(info, controls);
                cartList.appendChild(li);
            });
        }

        if (cartSubtotal) cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        if (cartDiscount) cartDiscount.textContent = discount > 0 ? `−$${discount.toFixed(2)} (10% bundle)` : '$0.00';
        if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;
    }

    function renderProducts() {
        const visible = filterAndSortProducts(PRODUCTS, {
            category: activeCategory,
            query: searchQuery,
            sort: activeSort
        });

        grid.innerHTML = '';

        if (resultsCount) {
            resultsCount.textContent = `Showing ${visible.length} of ${PRODUCTS.length} products`;
        }

        if (visible.length === 0) {
            if (emptyState) emptyState.hidden = false;
            return;
        }
        if (emptyState) emptyState.hidden = true;

        visible.forEach(product => {
            const inCart = cart.find(c => c.id === product.id);
            const card = document.createElement('article');
            card.className = 'product-card';

            const figure = document.createElement('figure');
            figure.className = 'product-media';

            const img = document.createElement('img');
            img.src = product.image;
            img.alt = product.imageAlt;
            img.width = 400;
            img.height = 250;
            img.loading = 'lazy';
            figure.appendChild(img);

            if (product.badge) {
                const badge = document.createElement('span');
                badge.className = 'product-badge';
                badge.textContent = product.badge;
                figure.appendChild(badge);
            }

            const body = document.createElement('div');
            body.className = 'product-body';

            const topRow = document.createElement('div');
            topRow.className = 'product-meta-row';

            const catTag = document.createElement('span');
            catTag.className = 'card-tag';
            catTag.textContent = product.category;

            const rating = document.createElement('span');
            rating.className = 'product-rating';
            rating.textContent = `★ ${product.rating.toFixed(1)} (${product.reviews})`;

            topRow.append(catTag, rating);

            const title = document.createElement('h3');
            title.textContent = product.title;

            const desc = document.createElement('p');
            desc.textContent = product.summary;

            const highlights = document.createElement('ul');
            highlights.className = 'product-highlights';
            product.highlights.forEach(point => {
                const li = document.createElement('li');
                li.textContent = point;
                highlights.appendChild(li);
            });

            const footer = document.createElement('div');
            footer.className = 'product-footer';

            const price = document.createElement('strong');
            price.className = 'product-price';
            price.textContent = `$${product.price}`;

            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = inCart ? 'btn btn-accent product-add-btn' : 'btn btn-primary product-add-btn';
            addBtn.textContent = inCart ? `In Cart (${inCart.qty}) +` : 'Add to Cart';
            addBtn.addEventListener('click', () => addToCart(product.id));

            footer.append(price, addBtn);
            body.append(topRow, title, desc, highlights, footer);
            card.append(figure, body);
            grid.appendChild(card);
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderProducts();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            activeSort = e.target.value;
            renderProducts();
        });
    }

    if (categoryContainer) {
        categoryContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.catalog-cat-btn');
            if (!btn) return;
            activeCategory = btn.dataset.category || 'All';
            categoryContainer.querySelectorAll('.catalog-cat-btn').forEach(item => {
                const isSelected = item === btn;
                item.classList.toggle('active', isSelected);
                item.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            });
            renderProducts();
        });
    }

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            cart = [];
            saveCart();
            renderCart();
            renderProducts();
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            const { itemCount, total } = calculateCartTotals(cart);
            cart = [];
            saveCart();
            renderCart();
            renderProducts();
            if (checkoutFeedback) {
                checkoutFeedback.textContent = `Order confirmed for ${itemCount} item${itemCount === 1 ? '' : 's'} ($${total.toFixed(2)}). Download links are ready in your inbox.`;
                checkoutFeedback.hidden = false;
            }
        });
    }

    renderCart();
    renderProducts();
}

// --- src/modules/weather.js ---
/**
 * Real-Time Weather Forecast Module
 * Uses Fetch API + async/await with Open-Meteo Geocoding and Forecast endpoints.
 */
class WeatherApiError extends Error {
    constructor(title, message, code, status = null) {
        super(message);
        this.name = 'WeatherApiError';
        this.title = title;
        this.code = code;
        this.status = status;
    }
}

const WMO_WEATHER_CODES = {
    0: { label: 'Clear Sky', dayIcon: '☀️', nightIcon: '🌙' },
    1: { label: 'Mainly Clear', dayIcon: '🌤️', nightIcon: '🌙' },
    2: { label: 'Partly Cloudy', dayIcon: '⛅', nightIcon: '☁️' },
    3: { label: 'Overcast', dayIcon: '☁️', nightIcon: '☁️' },
    45: { label: 'Fog', dayIcon: '🌫️', nightIcon: '🌫️' },
    48: { label: 'Depositing Rime Fog', dayIcon: '🌫️', nightIcon: '🌫️' },
    51: { label: 'Light Drizzle', dayIcon: '🌦️', nightIcon: '🌧️' },
    53: { label: 'Moderate Drizzle', dayIcon: '🌦️', nightIcon: '🌧️' },
    55: { label: 'Dense Drizzle', dayIcon: '🌧️', nightIcon: '🌧️' },
    56: { label: 'Light Freezing Drizzle', dayIcon: '🌧️', nightIcon: '🌧️' },
    57: { label: 'Dense Freezing Drizzle', dayIcon: '🌧️', nightIcon: '🌧️' },
    61: { label: 'Slight Rain', dayIcon: '🌦️', nightIcon: '🌧️' },
    63: { label: 'Moderate Rain', dayIcon: '🌧️', nightIcon: '🌧️' },
    65: { label: 'Heavy Rain', dayIcon: '🌧️', nightIcon: '🌧️' },
    66: { label: 'Light Freezing Rain', dayIcon: '🌨️', nightIcon: '🌨️' },
    67: { label: 'Heavy Freezing Rain', dayIcon: '🌨️', nightIcon: '🌨️' },
    71: { label: 'Slight Snowfall', dayIcon: '🌨️', nightIcon: '🌨️' },
    73: { label: 'Moderate Snowfall', dayIcon: '❄️', nightIcon: '❄️' },
    75: { label: 'Heavy Snowfall', dayIcon: '❄️', nightIcon: '❄️' },
    77: { label: 'Snow Grains', dayIcon: '❄️', nightIcon: '❄️' },
    80: { label: 'Slight Rain Showers', dayIcon: '🌦️', nightIcon: '🌧️' },
    81: { label: 'Moderate Rain Showers', dayIcon: '🌧️', nightIcon: '🌧️' },
    82: { label: 'Violent Rain Showers', dayIcon: '⛈️', nightIcon: '⛈️' },
    85: { label: 'Slight Snow Showers', dayIcon: '🌨️', nightIcon: '🌨️' },
    86: { label: 'Heavy Snow Showers', dayIcon: '❄️', nightIcon: '❄️' },
    95: { label: 'Thunderstorm', dayIcon: '⛈️', nightIcon: '⛈️' },
    96: { label: 'Thunderstorm with Hail', dayIcon: '⛈️', nightIcon: '⛈️' },
    99: { label: 'Severe Thunderstorm & Hail', dayIcon: '⛈️', nightIcon: '⛈️' }
};
function describeWeatherCode(code, isDay = 1) {
    const entry = WMO_WEATHER_CODES[code] || { label: 'Variable Conditions', dayIcon: '🌡️', nightIcon: '🌡️' };
    return {
        label: entry.label,
        icon: isDay ? entry.dayIcon : entry.nightIcon
    };
}
function formatWindDirection(degrees) {
    if (typeof degrees !== 'number' || Number.isNaN(degrees)) return 'N/A';
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16;
    return `${directions[index]} (${Math.round(degrees)}°)`;
}

function formatClockTime(isoString) {
    if (typeof isoString !== 'string' || !isoString.includes('T')) return '--';
    return isoString.split('T')[1].slice(0, 5);
}

function formatDayLabel(isoDate, index) {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
async function fetchJsonWithTimeout(url, { timeoutMs = 10000, signal: externalSignal } = {}) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new WeatherApiError(
            'You Appear to Be Offline',
            'No active internet connection detected. Reconnect to the network and try again.',
            'NETWORK_OFFLINE'
        );
    }

    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
        if (externalSignal.aborted) {
            controller.abort();
        } else {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true });
        }
    }

    const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeoutMs);

    let response;
    try {
        response = await fetch(url, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal
        });
    } catch (err) {
        if (err.name === 'AbortError') {
            if (timedOut) {
                throw new WeatherApiError(
                    'Request Timed Out',
                    `The weather service did not respond within ${timeoutMs / 1000} seconds. Please try again.`,
                    'REQUEST_TIMEOUT'
                );
            }
            throw err;
        }
        throw new WeatherApiError(
            'Network Request Failed',
            'Unable to reach the weather API. Check your internet connection and retry.',
            'NETWORK_ERROR'
        );
    } finally {
        clearTimeout(timeoutId);
        if (externalSignal) {
            externalSignal.removeEventListener('abort', onExternalAbort);
        }
    }

    let payload;
    try {
        payload = await response.json();
    } catch {
        if (!response.ok) {
            throw new WeatherApiError(
                `Server Error (HTTP ${response.status})`,
                `The weather API returned status ${response.status} ${response.statusText || ''}.`.trim(),
                'HTTP_ERROR',
                response.status
            );
        }
        throw new WeatherApiError(
            'Invalid API Response',
            'The server returned non-JSON or malformed response data.',
            'INVALID_JSON',
            response.status
        );
    }

    if (!response.ok) {
        const apiReason = payload && typeof payload.reason === 'string'
            ? payload.reason
            : `HTTP ${response.status} ${response.statusText || ''}`.trim();
        throw new WeatherApiError(
            `API Request Rejected (HTTP ${response.status})`,
            apiReason,
            'HTTP_ERROR',
            response.status
        );
    }

    if (!payload || typeof payload !== 'object') {
        throw new WeatherApiError(
            'Unexpected Payload Format',
            'The API response did not contain a valid JSON object.',
            'INVALID_JSON'
        );
    }

    return payload;
}
async function searchCityLocations(cityName, signal) {
    const query = cityName.trim();
    if (!query) {
        throw new WeatherApiError(
            'City Name Required',
            'Please enter a city name (for example: London, Tokyo, or New York) before searching.',
            'INVALID_INPUT'
        );
    }

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const geoJson = await fetchJsonWithTimeout(url, { signal });

    if (!Array.isArray(geoJson.results) || geoJson.results.length === 0) {
        throw new WeatherApiError(
            'City Not Found',
            `No matching location was found for "${query}". Check the spelling or try a nearby major city.`,
            'CITY_NOT_FOUND'
        );
    }

    return geoJson.results;
}
async function fetchForecastForLocation(location, unitSystem = 'metric', signal) {
    const params = new URLSearchParams({
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m',
        hourly: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: '6'
    });

    if (unitSystem === 'imperial') {
        params.set('temperature_unit', 'fahrenheit');
        params.set('wind_speed_unit', 'mph');
        params.set('precipitation_unit', 'inch');
    }

    return fetchJsonWithTimeout(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { signal });
}
function parseWeatherPayload(location, forecast) {
    const { current, current_units: currentUnits, hourly, daily } = forecast;

    if (!current || !currentUnits || !hourly || !Array.isArray(hourly.time) || !daily || !Array.isArray(daily.time)) {
        throw new WeatherApiError(
            'Incomplete Weather Data',
            'The weather response was missing expected current, hourly, or daily forecast objects.',
            'MALFORMED_PAYLOAD'
        );
    }

    const condition = describeWeatherCode(current.weather_code, current.is_day);
    const currentHourPrefix = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
    let startIdx = hourly.time.findIndex(t => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;

    const hourlySlices = [];
    for (let offset = 3; offset <= 24 && startIdx + offset < hourly.time.length; offset += 3) {
        const idx = startIdx + offset;
        const hourTime = hourly.time[idx];
        const hourNum = Number(formatClockTime(hourTime).split(':')[0]);
        const isHourDay = hourNum >= 6 && hourNum < 19 ? 1 : 0;
        const hourCondition = describeWeatherCode(hourly.weather_code[idx], isHourDay);

        hourlySlices.push({
            time: formatClockTime(hourTime),
            temperature: Math.round(hourly.temperature_2m[idx]),
            humidity: hourly.relative_humidity_2m[idx],
            windSpeed: Math.round(hourly.wind_speed_10m[idx]),
            icon: hourCondition.icon,
            label: hourCondition.label,
            tempUnit: currentUnits.temperature_2m
        });
    }

    const dailyOutlook = daily.time.slice(0, 5).map((dateStr, idx) => {
        const dayCondition = describeWeatherCode(daily.weather_code[idx], 1);
        return {
            date: dateStr,
            dayLabel: formatDayLabel(dateStr, idx),
            maxTemp: Math.round(daily.temperature_2m_max[idx]),
            minTemp: Math.round(daily.temperature_2m_min[idx]),
            precipChance: daily.precipitation_probability_max ? daily.precipitation_probability_max[idx] : null,
            uvMax: daily.uv_index_max ? daily.uv_index_max[idx] : null,
            sunrise: daily.sunrise ? formatClockTime(daily.sunrise[idx]) : '--',
            sunset: daily.sunset ? formatClockTime(daily.sunset[idx]) : '--',
            icon: dayCondition.icon,
            label: dayCondition.label,
            tempUnit: currentUnits.temperature_2m
        };
    });

    const todaySummary = dailyOutlook[0] || null;

    return {
        location: {
            id: location.id,
            name: location.name,
            regionParts: [location.admin1, location.country].filter(Boolean).join(', '),
            countryCode: location.country_code || '--',
            latitude: forecast.latitude ?? location.latitude,
            longitude: forecast.longitude ?? location.longitude,
            elevation: forecast.elevation ?? location.elevation ?? 0,
            timezone: forecast.timezone || location.timezone || 'UTC',
            timezoneAbbr: forecast.timezone_abbreviation || ''
        },
        current: {
            observedTime: current.time,
            temperature: Math.round(current.temperature_2m * 10) / 10,
            feelsLike: Math.round(current.apparent_temperature * 10) / 10,
            humidity: current.relative_humidity_2m,
            windSpeed: Math.round(current.wind_speed_10m * 10) / 10,
            windDirection: formatWindDirection(current.wind_direction_10m),
            pressure: Math.round(current.pressure_msl),
            cloudCover: current.cloud_cover,
            precipitation: current.precipitation,
            conditionLabel: condition.label,
            conditionIcon: condition.icon,
            todayMax: todaySummary ? todaySummary.maxTemp : null,
            todayMin: todaySummary ? todaySummary.minTemp : null,
            uvMax: todaySummary ? todaySummary.uvMax : null,
            sunrise: todaySummary ? todaySummary.sunrise : '--',
            sunset: todaySummary ? todaySummary.sunset : '--',
            units: {
                temp: currentUnits.temperature_2m,
                humidity: currentUnits.relative_humidity_2m,
                wind: currentUnits.wind_speed_10m,
                pressure: currentUnits.pressure_msl,
                cloud: currentUnits.cloud_cover,
                precip: currentUnits.precipitation
            }
        },
        hourlySlices,
        dailyOutlook
    };
}
function initWeatherDashboard() {
    const shell = document.getElementById('weather-shell');
    const searchForm = document.getElementById('weather-search-form');
    const cityInput = document.getElementById('weather-city-input');
    const unitButtons = document.querySelectorAll('.unit-btn');
    const presetsContainer = document.getElementById('weather-presets');
    const matchesContainer = document.getElementById('weather-matches');

    const loadingBox = document.getElementById('weather-loading');
    const loadingText = document.getElementById('weather-loading-text');
    const errorBox = document.getElementById('weather-error');
    const errorTitle = document.getElementById('weather-error-title');
    const errorMessage = document.getElementById('weather-error-message');
    const retryBtn = document.getElementById('weather-retry-btn');
    const dashboardBox = document.getElementById('weather-dashboard');

    if (!shell || !searchForm || !cityInput || !dashboardBox) return;

    const LAST_CITY_KEY = 'weather_last_city';
    const UNIT_KEY = 'weather_unit_system';
    const DEFAULT_CITIES = ['London', 'Tokyo', 'New York', 'Mumbai', 'Berlin'];

    let unitSystem = localStorage.getItem(UNIT_KEY) === 'imperial' ? 'imperial' : 'metric';
    let currentMatches = [];
    let activeLocation = null;
    let activeAbortController = null;
    let lastAttempt = { type: 'city', value: localStorage.getItem(LAST_CITY_KEY) || 'London' };

    function syncUnitButtons() {
        unitButtons.forEach(btn => {
            const isActive = btn.dataset.unit === unitSystem;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    function setLoadingState(message) {
        shell.setAttribute('aria-busy', 'true');
        loadingText.textContent = message;
        loadingBox.hidden = false;
        errorBox.hidden = true;
    }

    function clearLoadingState() {
        shell.setAttribute('aria-busy', 'false');
        loadingBox.hidden = true;
    }

    function showErrorState(err) {
        clearLoadingState();
        dashboardBox.hidden = true;
        errorBox.hidden = false;
        errorTitle.textContent = err.title || 'Unable to Fetch Weather Data';
        errorMessage.textContent = err.message || 'An unexpected error occurred while processing the weather request.';
    }

    function renderLocationMatches(matches, selectedId) {
        matchesContainer.innerHTML = '';
        if (!Array.isArray(matches) || matches.length <= 1) {
            matchesContainer.hidden = true;
            return;
        }

        const label = document.createElement('span');
        label.className = 'matches-label';
        label.textContent = 'Multiple matches found:';
        matchesContainer.appendChild(label);

        matches.forEach(match => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `match-chip ${match.id === selectedId ? 'active' : ''}`;
            const regionSuffix = [match.admin1, match.country_code].filter(Boolean).join(', ');
            btn.textContent = regionSuffix ? `${match.name} (${regionSuffix})` : match.name;
            btn.addEventListener('click', () => loadForecastByLocation(match));
            matchesContainer.appendChild(btn);
        });

        matchesContainer.hidden = false;
    }

    function updatePresetChips(recentCity) {
        if (!presetsContainer) return;
        const cities = [recentCity, ...DEFAULT_CITIES.filter(c => c.toLowerCase() !== recentCity.toLowerCase())].slice(0, 5);
        presetsContainer.innerHTML = '';
        cities.forEach(city => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'preset-chip';
            btn.dataset.city = city;
            btn.textContent = city;
            presetsContainer.appendChild(btn);
        });
    }

    function renderDashboard(model) {
        clearLoadingState();
        errorBox.hidden = true;
        dashboardBox.hidden = false;

        document.getElementById('weather-city-name').textContent = model.location.name;
        document.getElementById('weather-country-badge').textContent = model.location.countryCode;
        document.getElementById('weather-region-info').textContent = model.location.regionParts || model.location.timezone;
        document.getElementById('weather-coords-info').textContent =
            `Lat ${model.location.latitude.toFixed(2)}°, Lon ${model.location.longitude.toFixed(2)}° • Elev ${Math.round(model.location.elevation)} m • ${model.location.timezone}`;
        document.getElementById('weather-observed-time').textContent =
            `Observed: ${model.current.observedTime.replace('T', ' ')} (${model.location.timezoneAbbr || 'Local'})`;

        document.getElementById('weather-main-icon').textContent = model.current.conditionIcon;
        document.getElementById('weather-temp-value').textContent = `${model.current.temperature}${model.current.units.temp}`;
        document.getElementById('weather-condition-text').textContent = model.current.conditionLabel;
        document.getElementById('weather-feels-like').textContent = `Feels like ${model.current.feelsLike}${model.current.units.temp}`;

        document.getElementById('metric-temp').textContent = `${model.current.temperature}${model.current.units.temp}`;
        document.getElementById('metric-temp-range').textContent =
            model.current.todayMax !== null
                ? `High ${model.current.todayMax}${model.current.units.temp} / Low ${model.current.todayMin}${model.current.units.temp}`
                : 'Daily range unavailable';

        document.getElementById('metric-humidity').textContent = `${model.current.humidity}${model.current.units.humidity}`;
        document.getElementById('metric-humidity-sub').textContent =
            model.current.humidity >= 75 ? 'High atmospheric moisture' : model.current.humidity <= 30 ? 'Dry air conditions' : 'Comfortable humidity';

        document.getElementById('metric-wind').textContent = `${model.current.windSpeed} ${model.current.units.wind}`;
        document.getElementById('metric-wind-dir').textContent = `Direction: ${model.current.windDirection}`;

        document.getElementById('metric-pressure').textContent = `${model.current.pressure} ${model.current.units.pressure}`;
        document.getElementById('metric-clouds').textContent = `${model.current.cloudCover}${model.current.units.cloud}`;
        document.getElementById('metric-precip').textContent = `Precipitation: ${model.current.precipitation} ${model.current.units.precip}`;

        document.getElementById('metric-uv').textContent = model.current.uvMax !== null ? `UV ${model.current.uvMax}` : 'N/A';
        document.getElementById('metric-sun-times').textContent = `Sunrise ${model.current.sunrise} • Sunset ${model.current.sunset}`;

        const hourlyList = document.getElementById('weather-hourly-list');
        hourlyList.innerHTML = '';
        model.hourlySlices.forEach(slot => {
            const card = document.createElement('div');
            card.className = 'hourly-item';

            const timeEl = document.createElement('span');
            timeEl.className = 'hourly-time';
            timeEl.textContent = slot.time;

            const iconEl = document.createElement('span');
            iconEl.className = 'hourly-icon';
            iconEl.setAttribute('aria-hidden', 'true');
            iconEl.textContent = slot.icon;

            const tempEl = document.createElement('strong');
            tempEl.className = 'hourly-temp';
            tempEl.textContent = `${slot.temperature}${slot.tempUnit}`;

            const metaEl = document.createElement('span');
            metaEl.className = 'hourly-meta';
            metaEl.textContent = `💧 ${slot.humidity}% • 💨 ${slot.windSpeed}`;

            card.append(timeEl, iconEl, tempEl, metaEl);
            hourlyList.appendChild(card);
        });

        const dailyList = document.getElementById('weather-daily-list');
        dailyList.innerHTML = '';
        model.dailyOutlook.forEach(day => {
            const li = document.createElement('li');
            li.className = 'daily-item';

            const dayEl = document.createElement('span');
            dayEl.className = 'daily-day';
            dayEl.textContent = day.dayLabel;

            const iconEl = document.createElement('span');
            iconEl.className = 'daily-icon';
            iconEl.setAttribute('aria-hidden', 'true');
            iconEl.textContent = day.icon;

            const condEl = document.createElement('span');
            condEl.className = 'daily-cond';
            const precipText = day.precipChance !== null ? ` (${day.precipChance}% rain)` : '';
            condEl.textContent = `${day.label}${precipText}`;

            const tempsEl = document.createElement('span');
            tempsEl.className = 'daily-temps';
            tempsEl.textContent = `${day.maxTemp}${day.tempUnit}`;

            const lowSpan = document.createElement('span');
            lowSpan.className = 'daily-low';
            lowSpan.textContent = `/ ${day.minTemp}${day.tempUnit}`;
            tempsEl.appendChild(lowSpan);

            li.append(dayEl, iconEl, condEl, tempsEl);
            dailyList.appendChild(li);
        });
    }

    function beginAbortableRequest() {
        if (activeAbortController) {
            activeAbortController.abort();
        }
        activeAbortController = new AbortController();
        return activeAbortController.signal;
    }

    async function loadForecastByLocation(location) {
        const signal = beginAbortableRequest();
        lastAttempt = { type: 'location', value: location };
        setLoadingState(`Fetching live weather for ${location.name}...`);

        try {
            const forecastJson = await fetchForecastForLocation(location, unitSystem, signal);
            if (signal.aborted) return;

            activeLocation = location;
            localStorage.setItem(LAST_CITY_KEY, location.name);
            const viewModel = parseWeatherPayload(location, forecastJson);

            renderLocationMatches(currentMatches, location.id);
            renderDashboard(viewModel);
            updatePresetChips(location.name);
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            showErrorState(err);
        }
    }

    async function searchAndLoadCity(cityName) {
        const trimmed = cityName.trim();
        lastAttempt = { type: 'city', value: trimmed };
        const signal = beginAbortableRequest();

        setLoadingState(`Searching coordinates for "${trimmed || '...'}"...`);

        try {
            const matches = await searchCityLocations(trimmed, signal);
            if (signal.aborted) return;

            currentMatches = matches;
            const primaryLocation = matches[0];
            setLoadingState(`Loading weather forecast for ${primaryLocation.name}...`);

            const forecastJson = await fetchForecastForLocation(primaryLocation, unitSystem, signal);
            if (signal.aborted) return;

            activeLocation = primaryLocation;
            localStorage.setItem(LAST_CITY_KEY, primaryLocation.name);
            const viewModel = parseWeatherPayload(primaryLocation, forecastJson);

            renderLocationMatches(currentMatches, primaryLocation.id);
            renderDashboard(viewModel);
            updatePresetChips(primaryLocation.name);
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            currentMatches = [];
            matchesContainer.hidden = true;
            showErrorState(err);
        }
    }

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        searchAndLoadCity(cityInput.value);
    });

    if (presetsContainer) {
        presetsContainer.addEventListener('click', (e) => {
            const chip = e.target.closest('.preset-chip');
            if (!chip) return;
            const city = chip.dataset.city;
            if (!city) return;
            cityInput.value = city;
            searchAndLoadCity(city);
        });
    }

    unitButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextUnit = btn.dataset.unit;
            if (!nextUnit || nextUnit === unitSystem) return;
            unitSystem = nextUnit;
            localStorage.setItem(UNIT_KEY, unitSystem);
            syncUnitButtons();

            if (activeLocation) {
                loadForecastByLocation(activeLocation);
            } else {
                searchAndLoadCity(cityInput.value || localStorage.getItem(LAST_CITY_KEY) || 'London');
            }
        });
    });

    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            if (lastAttempt.type === 'location' && lastAttempt.value) {
                loadForecastByLocation(lastAttempt.value);
            } else {
                searchAndLoadCity(lastAttempt.value || cityInput.value || 'London');
            }
        });
    }

    syncUnitButtons();
    const initialCity = localStorage.getItem(LAST_CITY_KEY) || 'London';
    cityInput.value = initialCity;
    searchAndLoadCity(initialCity);
}

// --- src/modules/todo.js ---
/**
 * Task Manager Module
 * Full CRUD task management with inline editing, status filtering, and localStorage persistence.
 */
const STORAGE_KEY = 'portfolio_tasks_v2';
function initTodoApp() {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const itemsCount = document.getElementById('items-left-count');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const emptyMessage = document.getElementById('empty-state-message');

    if (!taskForm || !taskList) return;

    let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
        { id: 1, text: 'Finalize Q4 design review slides', completed: true },
        { id: 2, text: 'Send updated accessibility audit report', completed: false },
        { id: 3, text: 'Schedule weekly product sync', completed: false }
    ];

    let currentFilter = 'all';

    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function renderTasks() {
        let visibleTasks = tasks;
        if (currentFilter === 'active') {
            visibleTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            visibleTasks = tasks.filter(t => t.completed);
        }

        taskList.innerHTML = '';

        if (visibleTasks.length === 0) {
            if (emptyMessage) {
                emptyMessage.style.display = 'block';
                emptyMessage.textContent = tasks.length === 0 ? 'No tasks on your list! Add one above.' : 'No matching tasks.';
            }
        } else if (emptyMessage) {
            emptyMessage.style.display = 'none';
        }

        visibleTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'todo-checkbox';
            checkbox.checked = task.completed;
            checkbox.setAttribute('data-action', 'toggle');
            checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);

            const span = document.createElement('span');
            span.className = 'todo-text';
            span.textContent = task.text;
            span.title = 'Double-click to edit';
            span.setAttribute('data-action', 'edit');

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'btn-icon btn-delete';
            deleteBtn.setAttribute('data-action', 'delete');
            deleteBtn.setAttribute('title', 'Delete task');
            deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
            deleteBtn.textContent = '🗑️';

            li.append(checkbox, span, deleteBtn);
            taskList.appendChild(li);
        });

        if (itemsCount) {
            const activeCount = tasks.filter(t => !t.completed).length;
            itemsCount.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
        }

        if (clearCompletedBtn) {
            const completedCount = tasks.filter(t => t.completed).length;
            clearCompletedBtn.style.visibility = completedCount > 0 ? 'visible' : 'hidden';
            clearCompletedBtn.textContent = `Clear completed (${completedCount})`;
        }

        filterButtons.forEach(btn => {
            const isActive = btn.dataset.filter === currentFilter;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        tasks.push({ id: Date.now(), text, completed: false });
        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    });

    taskList.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-action]');
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        const li = actionBtn.closest('.todo-item');
        if (!li) return;

        const taskId = Number(li.dataset.id);
        if (action === 'toggle') {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            }
        } else if (action === 'delete') {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
        }
    });

    taskList.addEventListener('dblclick', (e) => {
        const textSpan = e.target.closest('.todo-text');
        if (!textSpan) return;

        const li = textSpan.closest('.todo-item');
        const taskId = Number(li.dataset.id);
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'inline-edit-input';
        input.value = task.text;

        textSpan.replaceWith(input);
        input.focus();

        let finished = false;
        function finishEdit() {
            if (finished) return;
            finished = true;
            const newText = input.value.trim();
            if (newText) {
                task.text = newText;
            } else {
                tasks = tasks.filter(t => t.id !== taskId);
            }
            saveTasks();
            renderTasks();
        }

        input.addEventListener('keydown', (evt) => {
            if (evt.key === 'Enter') finishEdit();
            if (evt.key === 'Escape') {
                finished = true;
                renderTasks();
            }
        });

        input.addEventListener('blur', finishEdit);
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener('click', () => {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks();
        });
    }

    renderTasks();
}

// --- src/modules/contact.js ---
/**
 * Contact Inquiry Module
 * Handles accessible client-side form submission without reloading the SPA.
 */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('contact-feedback');
    if (!form || !feedback) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const nameInput = document.getElementById('full-name');
        const senderName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'there';

        feedback.textContent = `Thank you, ${senderName}! Your inquiry has been received and we'll respond within 24 business hours.`;
        feedback.hidden = false;
        form.reset();
    });

    form.addEventListener('reset', () => {
        feedback.hidden = true;
    });
}

// --- src/main.js ---
/**
 * Application Entry Point
 * Bootstraps theme, SPA client-side router, digital catalog, weather forecast, task manager, and contact form.
 */






initTheme();

document.addEventListener('DOMContentLoaded', () => {
    initRouter();
    initCatalog();
    initWeatherDashboard();
    initTodoApp();
    initContactForm();
});
})();
