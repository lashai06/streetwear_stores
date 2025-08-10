// Streetwear Store — interactions & data

// Placeholder products; extend later
const PRODUCTS = [
  {id:'tee-01', name:'Graphic Tee', price:24.99, category:'tees'},
  {id:'hood-01', name:'Comfy Hoodie', price:39.99, category:'hoodies'},
  {id:'denim-01', name:'Denim Jeans', price:49.99, category:'denim'},
  {id:'jacket-01', name:'Denim Jacket', price:59.99, category:'outerwear'},
];

let CART = JSON.parse(localStorage.getItem('cart')||'{}');

const $ = (s,scope=document)=>scope.querySelector(s);
const $$ = (s,scope=document)=>Array.from(scope.querySelectorAll(s));

function format(n){ return n.toFixed(2); }

function updateYear(){ const y = new Date().getFullYear(); $$('#year').forEach?.(el=>el.textContent=y); const yEl=$('#year'); if(yEl) yEl.textContent=y; }

function saveCart(){ localStorage.setItem('cart', JSON.stringify(CART)); }

function addToCart(id, qty=1){
  CART[id] = (CART[id]||0) + qty;
  saveCart();
  updateCartUI();
}

function removeFromCart(id){
  delete CART[id];
  saveCart();
  updateCartUI();
}

function changeQty(id, delta){
  const next = (CART[id]||0)+delta;
  if(next <= 0) removeFromCart(id);
  else { CART[id]=next; saveCart(); updateCartUI(); }
}

function updateCartUI(){
  const count = Object.values(CART).reduce((s,n)=>s+n,0);
  const countEl = $('#cartCount'); if(countEl) countEl.textContent = count;
  const itemsEl = $('#cartItems'); const totalEl = $('#cartTotal');
  if(!itemsEl||!totalEl) return;
  itemsEl.innerHTML='';
  let total=0;
  for(const [id, qty] of Object.entries(CART)){
    const p = PRODUCTS.find(x=>x.id===id); if(!p) continue;
    total += p.price*qty;
    const row = document.createElement('div');
    row.className='cart-item';
    row.innerHTML = `
      <div class="thumb" style="width:48px;height:48px;border-radius:8px;background:linear-gradient(180deg,#111,#0d0d12);border:1px solid var(--border)"></div>
      <div style="flex:1">
        <div>${p.name}</div>
        <div class="muted">$${format(p.price)} × ${qty}</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" aria-label="Decrease">−</button>
        <button class="qty-btn" aria-label="Increase">+</button>
      </div>
      <button class="qty-btn" aria-label="Remove">×</button>
    `;
    const [dec, inc] = row.querySelectorAll('.qty-btn');
    const removeBtn = row.querySelectorAll('.qty-btn')[2];
    dec.onclick = ()=>changeQty(id,-1);
    inc.onclick = ()=>changeQty(id, 1);
    removeBtn.onclick = ()=>removeFromCart(id);
    itemsEl.appendChild(row);
  }
  totalEl.textContent = format(total);
}

function setupCartOverlay(){
  const overlay = $('#cartOverlay'); if(!overlay) return;
  $('#cartToggle')?.addEventListener('click', ()=>overlay.classList.add('show'));
  $('#closeCart')?.addEventListener('click', ()=>overlay.classList.remove('show'));
  overlay.addEventListener('click', (e)=>{ if(e.target===overlay) overlay.classList.remove('show'); });
}

function loadDarkPref(){
  const dark = localStorage.getItem('dark')==='1';
  if(dark) document.documentElement.classList.add('dark');
  const iconSpan = document.querySelector('#darkToggle .icon'); if(iconSpan) iconSpan.textContent = dark ? '☀️' : '🌙';
}

function toggleDark(){
  const root = document.documentElement;
  const isDark = root.classList.toggle('dark');
  localStorage.setItem('dark', isDark?'1':'0');
  const iconSpan = document.querySelector('#darkToggle .icon'); if(iconSpan) iconSpan.textContent = isDark ? '☀️' : '🌙';
}

function renderShop(){
  const grid = $('#grid'); if(!grid) return;
  function filtered(){
    const q = $('#searchInput').value.toLowerCase().trim();
    const cat = $('#categoryFilter').value;
    return PRODUCTS.filter(p=> (cat==='all'||p.category===cat) && p.name.toLowerCase().includes(q) );
  }
  function draw(){
    grid.innerHTML='';
    for(const p of filtered()){
      const card = document.createElement('article');
      card.className='product-card';
      card.innerHTML = `
        <a href="product.html?id=${p.id}" class="card-link">
          <div class="product-thumb"></div>
          <div class="product-meta">
            <div class="product-name">${p.name}</div>
            <div class="product-price">$${format(p.price)}</div>
          </div>
        </a>
      `;
      grid.appendChild(card);
    }
  }
  $('#searchInput').addEventListener('input', draw);
  $('#categoryFilter').addEventListener('change', draw);
  draw();
}

function renderProduct(){
  const params = new URLSearchParams(location.search);
  const id = params.get('id'); if(!id) return;
  const p = PRODUCTS.find(x=>x.id===id); if(!p) return;
  $('#pName').textContent = p.name;
  $('#pPrice').textContent = format(p.price);
  $('#pDesc').textContent = 'Placeholder description — swap with real copy.';
  $('#addBtn').onclick = ()=>addToCart(p.id, 1);
}

function revealOnScroll(){
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); obs.unobserve(e.target);} });
  }, {threshold:.15});
  document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
}

function tiltCards(){
  document.querySelectorAll('.tilt').forEach(card=>{
    card.addEventListener('mousemove', (e)=>{
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left)/r.width - .5;
      const y = (e.clientY - r.top)/r.height - .5;
      card.style.transform = `rotateX(${(-y*6).toFixed(2)}deg) rotateY(${(x*8).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', ()=>{
      card.style.transform = '';
    });
  });
}

function pageTransitions(){
  // simple fade in
  document.body.classList.add('ready');
  requestAnimationFrame(()=> document.body.classList.add('ready'));
  document.querySelector('.page').style.opacity = 1;
}

function init(){
  updateYear();
  loadDarkPref();
  $('#darkToggle')?.addEventListener('click', toggleDark);
  setupCartOverlay();
  updateCartUI();
  renderShop();
  renderProduct();
  revealOnScroll();
  tiltCards();
  pageTransitions();
}

document.addEventListener('DOMContentLoaded', init);
