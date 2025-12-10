/* Data & initial render
   - Uses inline simple avatar svgs for demo.
   - Filtering by category, search, and 'Load more' implemented.
*/

const COURSES = [
    { id: 1, title: 'The Ultimate Google Ads Training Course', author: ' | Jerome Bell', price: '$100', category: 'Marketing' },
    { id: 2, title: 'Product Management Fundamentals', author: ' | Marvin McKinney', price: '$480', category: 'Management' },
    { id: 3, title: 'HR Management and Analytics', author: ' | Leslie Alexander', price: '$200', category: 'HR & Recruiting' },
    { id: 4, title: 'Brand Management & PR Communications', author: ' | Kristin Watson', price: '$530', category: 'Marketing' },
    { id: 5, title: 'Graphic Design Basic', author: ' | Guy Hawkins', price: '$500', category: 'Design' },
    { id: 6, title: 'Business Development Management', author: ' | Dianne Russell', price: '$400', category: 'Management' },
    { id: 7, title: 'Highload Software Architecture', author: ' | Brooklyn Simmons', price: '$600', category: 'Development' },
    { id: 8, title: 'Human Resources — Selection and Recruitment', author: ' | Kathryn Murphy', price: '$150', category: 'HR & Recruiting' },
    { id: 9, title: 'User Experience. Human-centered Design', author: ' | Cody Fisher', price: '$240', category: 'Design' },
    { id: 10, title: 'Highload Software Architecture', author: ' | Brooklyn Simmons', price: '$600', category: 'Development' },
    { id: 11, title: 'Human Resources — Selection and Recruitment', author: ' | Kathryn Murphy', price: '$150', category: 'HR & Recruiting' },
    { id: 12, title: 'User Experience. Human-centered Design', author: ' | Cody Fisher', price: '$240', category: 'Design' }
];

// BEM helpers
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const grid = $('#grid');
const filtersWrap = $('#filters');
const searchInput = $('#searchInput');
const loadMoreBtn = $('#loadMore');

let activeCategory = 'All';
let query = '';
let visibleCount = 9; // initially show all from mockup (use smaller number if you want progressive loading)

// Build unique categories (preserve order)
const categories = ['All', ...Array.from(new Set(COURSES.map(c => c.category)))];

// Render filters
function renderFilters() {
    filtersWrap.innerHTML = '';

    // считаем количество курсов по категориям
    const counts = {};
    COURSES.forEach(c => {
        counts[c.category] = (counts[c.category] || 0) + 1;
    });

    const totalAll = COURSES.length;

    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';

        btn.className = 'filter' + (cat === activeCategory ? ' filter--active' : '');
        btn.dataset.category = cat;

        const count = cat === 'All' ? totalAll : counts[cat] || 0;

        // Добавляем число в формате степени
        btn.innerHTML = `${cat}<sup class="filter__sup">${count}</sup>`;

        btn.addEventListener('click', onFilterClick);
        filtersWrap.appendChild(btn);
    });
}

// Utility: simple avatar svg (placeholder)
// returns a string of inline svg with different poses (to mimic photos)
function avatarSVG(seed = 1) {
    const colors = ['#fff', '#f7f7f7', '#f3f3f3'];
    const face = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>
        <rect width='120' height='120' fill='none'/>
        <circle cx='60' cy='40' r='18' fill='#fff' opacity='0.95'/>
        <path d='M20 110c0-25 20-45 40-45s40 20 40 45' fill='none' stroke='#fff' stroke-width='3' stroke-linecap='round'/>
    </svg>`);
    return `data:image/svg+xml;utf8,${face}`;
}

// Escape text
function esc(str) { return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": "&#39;" }[s])); }

// Render cards
function renderCards() {
    grid.innerHTML = '';
    const q = query.trim().toLowerCase();
    const list = COURSES.filter(item => {
        const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
        const matchesQuery = q === '' || item.title.toLowerCase().includes(q);
        return matchesCategory && matchesQuery;
    }).slice(0, visibleCount);

    list.forEach((item, i) => {
        const card = document.createElement('article');
        card.className = 'card';
        card.dataset.title = item.title.toLowerCase();
        card.dataset.category = item.category;

        // choose badge color by category
        const badgeColor = badgeFor(item.category);

        card.innerHTML = `
        <div class="card__media" aria-hidden="true">
            <img src="${avatarSVG(i)}" alt="" style="width:120px;height:120px;object-fit:contain;filter:drop-shadow(0 1px 0 rgba(0,0,0,0.06))" />
        </div>
        <div class="card__body">
            <div class="card__meta">
                <span class="tag" style="background:${badgeColor.bg};color:${badgeColor.color};">${esc(item.category)}</span>          
            </div>
            <h3 class="card__title">${esc(item.title)}</h3>
            <div class="card__author">
                <span class="card__price">${esc(item.price)}</span>
                <span class="card__author">${esc(item.author)}</span>
            </div>
        </div>
        `;
        grid.appendChild(card);
    });

    // hide load more if there are no more items
    const total = COURSES.filter(item => (activeCategory === 'All' || item.category === activeCategory) && (item.title.toLowerCase().includes(q))).length;
    loadMoreBtn.style.display = (visibleCount < total) ? 'inline-flex' : 'none';
}

function badgeFor(category) {
    // pick colors similar to mockup
    switch (category) {
        case 'Marketing': return { bg: '#03cea4', color: '#eef3ff' }; // green
        case 'Management': return { bg: '#5a87fc', color: '#eef3ff' }; // blue
        case 'HR & Recruiting': return { bg: '#f89828', color: '#eef3ff' }; // orange
        case 'Design': return { bg: '#f52f6e', color: '#eef3ff' }; // purple
        case 'Development': return { bg: '#7772f1', color: '#eef3ff' }; // deep blue
        default: return { bg: '#1fa65a', color: '#eef3ff' };
    }
}

// Filter click
function onFilterClick(e) {
    const btn = e.currentTarget;
    const cat = btn.dataset.category;
    $$('.filter').forEach(n => n.classList.remove('filter--active'));
    btn.classList.add('filter--active');
    activeCategory = cat;
    visibleCount = 9;
    renderCards();
}

// Search (debounced)
let searchTimer = null;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        query = e.target.value;
        visibleCount = 9;
        renderCards();
    }, 120);
});

// Load more
loadMoreBtn.addEventListener('click', () => {
    visibleCount += 6; // append more
    renderCards();
});

// Accessibility: Enter key on filters
filtersWrap.addEventListener('keyup', (e) => {
    if (e.key === 'Enter' && e.target.matches('.filter')) e.target.click();
});

// Init
renderFilters();
renderCards();
