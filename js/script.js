/* ---------- DADOS ---------- */
const U = id => `https://images.unsplash.com/${id}?w=600&q=70`;
const DISHES = [
  {id:1,cat:'Carnes',nome:'Costela na brasa',desc:'Costela bovina assada por 10 horas, farofa de banana e vinagrete.',preco:78,img:U('photo-1544025162-d76694265947')},
  {id:2,cat:'Carnes',nome:'Hambúrguer da casa',desc:'Blend 180 g, queijo canastra, cebola caramelizada e pão de batata.',preco:46,img:U('photo-1551782450-a2132b4ba21d')},
  {id:3,cat:'Massas',nome:'Fettuccine ao ragu',desc:'Massa fresca com ragu de ossobuco cozido lentamente.',preco:62,img:U('photo-1621996346565-e3dbc646d9a9')},
  {id:4,cat:'Massas',nome:'Pizza de forno a lenha',desc:'Tomate italiano, muçarela de búfala e manjericão.',preco:54,img:U('photo-1565299624946-b28f40a0ae38')},
  {id:5,cat:'Saladas',nome:'Salada da horta',desc:'Folhas, tomate cereja, grão-de-bico crocante e molho de limão.',preco:34,img:U('photo-1546069901-ba9599a7e63c')},
  {id:6,cat:'Saladas',nome:'Bowl de salmão',desc:'Salmão grelhado, arroz, abacate e gergelim.',preco:58,img:U('photo-1504674900247-0877df9cc836')},
  {id:7,cat:'Sobremesas',nome:'Panqueca de doce de leite',desc:'Três camadas com sorvete de creme e calda quente.',preco:28,img:U('photo-1567620905732-2d1ec7ab7445')},
  {id:8,cat:'Sobremesas',nome:'Petit gâteau',desc:'Chocolate belga com sorvete de baunilha.',preco:32,img:U('photo-1624353365286-3f8d62daad51')}
];
const brl = v => v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- ROTEADOR SPA ---------- */
const views = $$('.view');
function route(){
  const name = (location.hash||'#inicio').slice(1);
  const target = views.find(v=>v.id===name) || views[0];
  views.forEach(v=>v.classList.toggle('active',v===target));
  $$('[data-link]').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+target.id));
  $('#links').classList.remove('open');
  $('#burger').setAttribute('aria-expanded','false');
  window.scrollTo({top:0,behavior:'instant'});
  document.title = `${target.id[0].toUpperCase()+target.id.slice(1)} · Sal & Brasa`;
}
addEventListener('hashchange',route);

/* ---------- MENU MOBILE ---------- */
$('#burger').onclick = ()=>{
  const open = $('#links').classList.toggle('open');
  $('#burger').setAttribute('aria-expanded',open);
};

/* ---------- CARDÁPIO ---------- */
const cats = ['Todos',...new Set(DISHES.map(d=>d.cat))];
let current = 'Todos';
function renderTabs(){
  $('#tabs').innerHTML = cats.map(c=>`<button class="tab" aria-pressed="${c===current}" data-cat="${c}">${c}</button>`).join('');
}
function renderGrid(){
  const list = DISHES.filter(d=>current==='Todos'||d.cat===current);
  $('#grid').innerHTML = list.map(d=>`
    <article class="card">
      <img src="${d.img}" alt="${d.nome}" loading="lazy" onerror="this.style.visibility='hidden'">
      <div class="body"><h3>${d.nome}</h3><p>${d.desc}</p>
        <div class="foot"><span class="price">${brl(d.preco)}</span>
        <button class="add" data-id="${d.id}" aria-label="Adicionar ${d.nome} ao pedido">+</button></div>
      </div>
    </article>`).join('');
}
$('#tabs').onclick = e=>{
  const b = e.target.closest('.tab'); if(!b) return;
  current = b.dataset.cat; renderTabs(); renderGrid();
};
$('#grid').onclick = e=>{
  const b = e.target.closest('.add'); if(!b) return;
  addItem(+b.dataset.id);
};

/* ---------- CARRINHO ---------- */
let cart = {};
function toast(t){
  const el = $('#toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(()=>el.classList.remove('show'),2200);
}
function addItem(id){ cart[id]=(cart[id]||0)+1; renderCart(); toast(DISHES.find(d=>d.id===id).nome+' adicionado'); }
function renderCart(){
  const ids = Object.keys(cart);
  const qty = ids.reduce((s,i)=>s+cart[i],0);
  const total = ids.reduce((s,i)=>s+cart[i]*DISHES.find(d=>d.id==i).preco,0);
  $('#count').textContent = qty;
  $('#total').textContent = brl(total);
  $('#items').innerHTML = ids.length ? ids.map(i=>{
    const d = DISHES.find(x=>x.id==i);
    return `<div class="item"><strong>${d.nome}</strong><span>${brl(d.preco*cart[i])}</span>
      <div class="qty"><button data-m="${i}" aria-label="Remover um">−</button>${cart[i]}<button data-p="${i}" aria-label="Adicionar um">+</button></div></div>`;
  }).join('') : '<p class="empty">Seu pedido está vazio. Escolha algo no cardápio.</p>';
}
$('#items').onclick = e=>{
  const m = e.target.dataset.m, p = e.target.dataset.p;
  if(m){ cart[m]--; if(cart[m]<=0) delete cart[m]; }
  if(p){ cart[p]++; }
  renderCart();
};
function toggleCart(open){
  $('#drawer').classList.toggle('open',open);
  $('#scrim').classList.toggle('show',open);
  $('#drawer').setAttribute('aria-hidden',!open);
}
$('#openCart').onclick = ()=>toggleCart(true);
$('#closeCart').onclick = $('#scrim').onclick = ()=>toggleCart(false);
addEventListener('keydown',e=>{ if(e.key==='Escape') toggleCart(false); });
$('#checkout').onclick = ()=>{
  if(!Object.keys(cart).length){ toast('Adicione um prato antes de finalizar'); return; }
  cart = {}; renderCart(); toggleCart(false);
  toast('Pedido enviado! Avisaremos quando estiver pronto.');
};

/* ---------- FORMULÁRIOS ---------- */
function validate(form){
  let ok = true;
  $$('input[required],select[required],textarea[required]',form).forEach(f=>{
    let m = '';
    if(!f.value.trim()) m = 'Preencha este campo.';
    else if(f.type==='email' && !/^\S+@\S+\.\S+$/.test(f.value)) m = 'Digite um e-mail válido.';
    else if(f.type==='number' && (+f.value<+f.min || +f.value>+f.max)) m = `Informe de ${f.min} a ${f.max}.`;
    else if(f.type==='date' && f.value < new Date().toISOString().slice(0,10)) m = 'Escolha uma data a partir de hoje.';
    f.classList.toggle('err',!!m);
    f.parentElement.querySelector('.msg').textContent = m;
    if(m) ok = false;
  });
  return ok;
}
$('#data').min = new Date().toISOString().slice(0,10);
$('#resForm').addEventListener('submit',e=>{
  e.preventDefault();
  if(!validate(e.target)) return;
  const f = e.target, d = new Date(f.data.value+'T00:00').toLocaleDateString('pt-BR');
  const ok = $('#resOk');
  ok.textContent = `Reserva recebida, ${f.nome.value.split(' ')[0]}! Mesa para ${f.pessoas.value} em ${d} às ${f.hora.value}. Enviaremos a confirmação para ${f.email.value}.`;
  ok.style.display = 'block'; f.reset(); f.pessoas.value = 2;
});
$('#ctForm').addEventListener('submit',e=>{
  e.preventDefault();
  if(!validate(e.target)) return;
  const ok = $('#ctOk');
  ok.textContent = 'Mensagem enviada! Responderemos em breve.';
  ok.style.display = 'block'; e.target.reset();
});

/* ---------- INICIAR ---------- */
$('#year').textContent = new Date().getFullYear();
renderTabs(); renderGrid(); renderCart(); route();