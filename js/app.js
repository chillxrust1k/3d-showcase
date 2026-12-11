// ВОРС: 3D-витрина мебели на <model-viewer>
const PRODUCTS = {
  chair: {
    tab: 'Кресло',
    src: 'models/chair.glb',
    alt: '3D-модель бархатного кресла',
    category: 'Кресла',
    title: 'Кресло «Сиена»',
    lead: 'Низкое лаунж-кресло со стёганым бархатным сиденьем, мягкой спинкой и ножками из ясеня.',
    price: 34900,
    oldPrice: 41900,
    orbit: '30deg 72deg auto',
    variants: [
      { id: 'Mango Velvet', label: 'Манго', color: '#ec6a3d' },
      { id: 'Peacock Velvet', label: 'Павлин', color: '#1d5a5c' },
    ],
    facts: ['Бархат плотностью 420 г/м²', 'Массив ясеня', 'Нагрузка до 120 кг', 'Гарантия 3 года'],
    hotspots: [
      { pos: '0.1 0.41 0.12', normal: '0 1 0', title: 'Сиденье', text: 'Стёганая пена высокой упругости, не продавливается со временем.' },
      { pos: '-0.2 0.6 -0.17', normal: '0 0 1', title: 'Спинка', text: 'Мягкий валик с декоративными пуговицами.' },
      { pos: '0.34 0.08 0.21', normal: '0 0 1', title: 'Ножки', text: 'Массив ясеня на скрытом стальном каркасе.' },
    ],
    details: [
      { title: 'Бархат с ворсом', text: 'Ткань переливается при разном свете: в 3D это видно, если повернуть модель.' },
      { title: 'Дерево', text: 'Ножки из ясеня, у каждой свой рисунок волокон.' },
      { title: 'Стёжка', text: 'Сиденье прошито ромбами, поэтому подушка не съезжает и держит форму.' },
    ],
  },
  sofa: {
    tab: 'Диван',
    src: 'models/sofa.glb',
    alt: '3D-модель бархатного дивана',
    category: 'Диваны',
    title: 'Диван «Глэм»',
    lead: 'Изогнутый диван с бархатной обивкой в пяти оттенках и тонкими ножками с латунными наконечниками.',
    price: 89900,
    oldPrice: 104900,
    orbit: '25deg 75deg auto',
    variants: [
      { id: 'Champagne', label: 'Шампань', color: '#d9c4a1' },
      { id: 'Navy', label: 'Тёмно-синий', color: '#25304c' },
      { id: 'Gray', label: 'Серый', color: '#8b8a88' },
      { id: 'Black', label: 'Чёрный', color: '#222222' },
      { id: 'Pale Pink', label: 'Пудровый', color: '#e4b8b4' },
    ],
    facts: ['Посадка на троих', 'Пружинный блок', 'Латунные наконечники', 'Гарантия 5 лет'],
    hotspots: [
      { pos: '0 0.47 0.12', normal: '0 1 0', title: 'Посадка', text: 'Независимый пружинный блок и слой пуха сверху.' },
      { pos: '0.3 0.74 -0.35', normal: '0 1 0', title: 'Спинка', text: 'Плавный изгиб обнимает сидящих, как у кресла.' },
      { pos: '0.96 0.12 0.38', normal: '0 0 1', title: 'Ножки', text: 'Сталь с латунными наконечниками, не царапают пол.' },
    ],
    details: [
      { title: 'Пять оттенков', text: 'Переключите обивку: цвета загружаются прямо в модель, без перезагрузки.' },
      { title: 'Изгиб', text: 'Округлая форма без углов: диван можно ставить в центр комнаты, а не только к стене.' },
      { title: 'Латунь', text: 'Тонкие ножки с латунными наконечниками визуально облегчают диван.' },
    ],
  },
};

const $ = (id) => document.getElementById(id);
const viewer = $('viewer');
const rub = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let current = null;
let qty = 1;
let showDims = false;
let showHotspots = true;

/* ---------- Вкладки ---------- */
function renderTabs() {
  const tabs = $('tabs');
  tabs.innerHTML = '';
  for (const [key, p] of Object.entries(PRODUCTS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.className = 'tab';
    b.textContent = p.tab;
    b.dataset.key = key;
    b.addEventListener('click', () => selectProduct(key));
    tabs.append(b);
  }
}

function selectProduct(key) {
  if (!PRODUCTS[key]) key = 'chair';
  if (current === key) return;
  current = key;
  const p = PRODUCTS[key];

  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.key === key)));
  $('pCategory').textContent = p.category;
  $('pTitle').textContent = p.title;
  $('pLead').textContent = p.lead;
  $('pPrice').textContent = rub.format(p.price);
  $('pPriceOld').textContent = rub.format(p.oldPrice);
  $('pFacts').innerHTML = p.facts.map((f) => `<li>${f}</li>`).join('');
  $('detailCards').innerHTML = p.details
    .map((d, i) => `<article class="card"><span class="card-num">0${i + 1}</span><h3>${d.title}</h3><p>${d.text}</p></article>`)
    .join('');

  renderSwatches(p);
  clearSlots();
  $('viewerError').hidden = true;

  viewer.alt = p.alt;
  viewer.cameraOrbit = p.orbit;
  viewer.src = p.src;

  const url = new URL(location.href);
  url.searchParams.set('model', key);
  history.replaceState(null, '', url);
}

/* ---------- Обивка (KHR_materials_variants) ---------- */
function renderSwatches(p) {
  const box = $('swatches');
  box.innerHTML = '';
  p.variants.forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.style.setProperty('--c', v.color);
    b.title = v.label;
    b.setAttribute('aria-label', v.label);
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => setVariant(v));
    box.append(b);
  });
  $('variantName').textContent = p.variants[0].label;
}

function setVariant(v) {
  viewer.variantName = v.id;
  $('variantName').textContent = v.label;
  document.querySelectorAll('.swatch').forEach((s) => s.setAttribute('aria-pressed', String(s.title === v.label)));
}

/* ---------- Хотспоты и размеры ---------- */
function clearSlots() {
  viewer.querySelectorAll('[slot^="hotspot"], .dim-lines').forEach((el) => el.remove());
}

function addHotspots(p) {
  p.hotspots.forEach((h, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hotspot';
    b.slot = `hotspot-info-${i}`;
    b.dataset.position = h.pos;
    b.dataset.normal = h.normal;
    b.innerHTML = `<span class="hotspot-dot">${i + 1}</span><span class="hotspot-note"><strong>${h.title}</strong>${h.text}</span>`;
    b.addEventListener('click', () => b.classList.toggle('open'));
    viewer.append(b);
  });
}

const DIM_DOTS = ['-X-Y+Z', '+X-Y+Z', '+X+Y+Z', '+X-Y-Z'];
const DIM_LINES = [['-X-Y+Z', '+X-Y+Z'], ['+X-Y+Z', '+X+Y+Z'], ['+X-Y+Z', '+X-Y-Z']];

function addDimensions() {
  const c = viewer.getBoundingBoxCenter();
  const s = viewer.getDimensions();
  const h = { x: s.x / 2, y: s.y / 2, z: s.z / 2 };
  const pt = (code) => {
    const sign = (axis) => (code.includes('+' + axis) ? 1 : -1);
    return `${c.x + sign('X') * h.x} ${c.y + sign('Y') * h.y} ${c.z + sign('Z') * h.z}`;
  };
  const cm = (m) => `${Math.round(m * 100)} см`;

  DIM_DOTS.forEach((code) => {
    const d = document.createElement('div');
    d.className = 'dim-dot';
    d.slot = `hotspot-dot${code}`;
    d.dataset.position = pt(code);
    viewer.append(d);
  });

  const labels = [
    { slot: 'w', pos: `${c.x} ${c.y - h.y} ${c.z + h.z}`, text: `Ширина ${cm(s.x)}` },
    { slot: 'h', pos: `${c.x + h.x} ${c.y} ${c.z + h.z}`, text: `Высота ${cm(s.y)}` },
    { slot: 'd', pos: `${c.x + h.x} ${c.y - h.y} ${c.z}`, text: `Глубина ${cm(s.z)}` },
  ];
  labels.forEach((l) => {
    const d = document.createElement('div');
    d.className = 'dim-label';
    d.slot = `hotspot-dim-${l.slot}`;
    d.dataset.position = l.pos;
    d.textContent = l.text;
    viewer.append(d);
  });

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('dim-lines');
  svg.setAttribute('aria-hidden', 'true');
  DIM_LINES.forEach(() => svg.append(document.createElementNS('http://www.w3.org/2000/svg', 'line')));
  viewer.append(svg);
  drawDimLines();
}

function drawDimLines() {
  const svg = viewer.querySelector('.dim-lines');
  if (!svg) return;
  const lines = svg.querySelectorAll('line');
  DIM_LINES.forEach(([a, b], i) => {
    const p1 = viewer.queryHotspot(`hotspot-dot${a}`);
    const p2 = viewer.queryHotspot(`hotspot-dot${b}`);
    if (!p1 || !p2) return;
    lines[i].setAttribute('x1', p1.canvasPosition.x);
    lines[i].setAttribute('y1', p1.canvasPosition.y);
    lines[i].setAttribute('x2', p2.canvasPosition.x);
    lines[i].setAttribute('y2', p2.canvasPosition.y);
  });
}

function applyToggles() {
  viewer.classList.toggle('show-dims', showDims);
  viewer.classList.toggle('hide-hotspots', !showHotspots);
  $('dimsBtn').setAttribute('aria-pressed', String(showDims));
  $('hotspotsBtn').setAttribute('aria-pressed', String(showHotspots));
  if (showDims) requestAnimationFrame(drawDimLines);
}

/* ---------- События модели ---------- */
viewer.addEventListener('load', () => {
  const p = PRODUCTS[current];
  clearSlots();
  addHotspots(p);
  addDimensions();
  applyToggles();
  if (viewer.availableVariants.length) setVariant(p.variants[0]);
});

viewer.addEventListener('camera-change', () => {
  if (showDims) drawDimLines();
});

viewer.addEventListener('progress', (e) => {
  const pr = e.detail.totalProgress;
  $('progress').classList.toggle('done', pr >= 1);
  $('progressBar').style.transform = `scaleX(${pr})`;
});

viewer.addEventListener('error', () => {
  $('viewerError').hidden = false;
});

/* ---------- Кнопки вида ---------- */
$('rotateBtn').addEventListener('click', (e) => {
  viewer.autoRotate = !viewer.autoRotate;
  e.currentTarget.setAttribute('aria-pressed', String(viewer.autoRotate));
});
$('dimsBtn').addEventListener('click', () => { showDims = !showDims; applyToggles(); });
$('hotspotsBtn').addEventListener('click', () => { showHotspots = !showHotspots; applyToggles(); });
$('resetBtn').addEventListener('click', () => {
  viewer.cameraOrbit = PRODUCTS[current].orbit;
  viewer.cameraTarget = 'auto';
  viewer.fieldOfView = 'auto';
  viewer.resetTurntableRotation?.();
});

if (reducedMotion) {
  viewer.autoRotate = false;
  $('rotateBtn').setAttribute('aria-pressed', 'false');
}

/* ---------- Количество и корзина (демо, localStorage) ---------- */
const CART_KEY = 'vors-cart';
const readCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const updateCartCount = () => { $('cartCount').textContent = readCart().reduce((n, i) => n + i.qty, 0); };

$('qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('qty').textContent = qty; });
$('qtyPlus').addEventListener('click', () => { qty = Math.min(9, qty + 1); $('qty').textContent = qty; });

$('addBtn').addEventListener('click', () => {
  const p = PRODUCTS[current];
  const variant = $('variantName').textContent;
  const cart = readCart();
  cart.push({ product: current, variant, qty });
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
  toast(`${p.title}, ${variant.toLowerCase()} × ${qty}: добавлено в корзину`);
  const cartBtn = $('cartBtn');
  cartBtn.classList.remove('bump');
  void cartBtn.offsetWidth;
  cartBtn.classList.add('bump');
});

$('cartBtn').addEventListener('click', () => {
  const n = readCart().reduce((s, i) => s + i.qty, 0);
  toast(n ? `В корзине ${n} шт. Это демо-магазин, оформить заказ нельзя.` : 'Корзина пока пуста');
});

let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ---------- Старт ---------- */
renderTabs();
updateCartCount();
selectProduct(new URLSearchParams(location.search).get('model') || 'chair');
