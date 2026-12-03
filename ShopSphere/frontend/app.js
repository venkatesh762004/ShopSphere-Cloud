// ShopSphere: existing storefront UI + AWS API Gateway
const API_BASE = "https://9jma2dcylf.execute-api.us-west-2.amazonaws.com/dev";
const DEMO_USER_ID = "user001"; // Temporary demo ID; replace with Cognito sub after authentication is configured.

const products = [
  {id:"p-101",name:"Studio Wireless Headphones",category:"Tech",price:3499,description:"Comfort-first sound for focused days and slow evenings.",emoji:"🎧",bg:"#e4e9df",tag:"BESTSELLER"},
  {id:"p-102",name:"Ceramic Pour-over Set",category:"Home",price:1899,description:"A calm little ritual for your morning coffee.",emoji:"☕",bg:"#eee2d1",tag:"NEW"},
  {id:"p-103",name:"Everyday Carry Bottle",category:"Lifestyle",price:899,description:"A reusable companion for wherever the day goes.",emoji:"🧴",bg:"#dce7e8",tag:"EVERYDAY"},
  {id:"p-104",name:"Minimal Desk Lamp",category:"Home",price:2299,description:"A warm glow for your workspace and reading nook.",emoji:"💡",bg:"#eee7ce",tag:"DESIGN PICK"},
  {id:"p-105",name:"Compact Bluetooth Speaker",category:"Tech",price:2499,description:"Room-filling playlists in a small, simple form.",emoji:"🔊",bg:"#e8dfeb",tag:"POPULAR"},
  {id:"p-106",name:"Canvas Weekender Bag",category:"Lifestyle",price:1599,description:"An easy-going carryall for quick plans and getaways.",emoji:"👜",bg:"#e9dfd4",tag:"JUST IN"}
];
const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n)||0);
const state = {category:"All",search:"",cart:[]};
const $ = s => document.querySelector(s);
const productGrid = $("#product-grid");

async function api(path, options={}) {
  const r = await fetch(API_BASE+path,{...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});
  const t = await r.text(); let d={};
  try { d=t?JSON.parse(t):{}; } catch { d={message:t}; }
  if(!r.ok) throw new Error(d.message||`HTTP ${r.status}`);
  return d;
}
function listFrom(d,keys) {
  if(Array.isArray(d)) return d;
  for(const k of keys) if(Array.isArray(d?.[k])) return d[k];
  return [];
}
function renderProducts(){
  const visible=products.filter(p=>(state.category==="All"||p.category===state.category)&&(p.name+" "+p.description).toLowerCase().includes(state.search.toLowerCase()));
  $("#result-count").textContent=`${visible.length} product${visible.length===1?"":"s"}`;
  productGrid.innerHTML=visible.length?visible.map(p=>`
    <article class="product-card">
      <div class="product-art" style="background:${p.bg}"><span class="product-tag">${p.tag}</span><span class="shape" aria-hidden="true">${p.emoji}</span></div>
      <div class="product-info"><span class="product-category">${p.category}</span>
        <div class="product-title-row"><h3 class="product-title">${p.name}</h3><span class="product-price">${money(p.price)}</span></div>
        <p class="product-description">${p.description}</p><button class="add-button" data-add="${p.id}">＋ Add to cart</button>
      </div></article>`).join(""):`<p class="empty-results">No products found. Try another search or category.</p>`;
}
function renderCart(){
  const count=state.cart.reduce((s,x)=>s+x.quantity,0), total=state.cart.reduce((s,x)=>s+x.product.price*x.quantity,0);
  $("#cart-count").textContent=count; $("#cart-subtotal").textContent=money(total); $("#checkout-total").textContent=money(total);
  $("#cart-empty").classList.toggle("visible",!state.cart.length); $("#cart-summary").classList.toggle("hidden",!state.cart.length);
  $("#cart-items").innerHTML=state.cart.map(x=>`
    <div class="cart-row"><div class="cart-thumb" style="background:${x.product.bg}">${x.product.emoji}</div>
    <div><h3>${x.product.name}</h3><p>${money(x.product.price)}</p><div class="quantity-controls">
    <button data-qty="${x.product.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${x.quantity}</span>
    <button data-qty="${x.product.id}" data-change="1" aria-label="Increase quantity">＋</button>
    <button class="remove-button" data-remove="${x.product.id}">Remove</button></div></div><strong>${money(x.product.price*x.quantity)}</strong></div>`).join("");
}
function toast(msg){
  const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>el.classList.remove("show"),2500);
}
function openCart(){ $("#cart-drawer").classList.add("open");$("#cart-drawer").setAttribute("aria-hidden","false");$("#drawer-backdrop").hidden=false;document.body.style.overflow="hidden"; }
function closeCart(){ $("#cart-drawer").classList.remove("open");$("#cart-drawer").setAttribute("aria-hidden","true");$("#drawer-backdrop").hidden=true;document.body.style.overflow=""; }

// Fetch Products; retain the existing curated catalogue if the API returns no compatible items.
async function loadProducts(){
  try{
    const d=await api("/products"), rows=listFrom(d,["products","items"]);
    if(rows.length){
      const mapped=rows.map((p,i)=>({id:String(p.productId||p.id||`product-${i+1}`),name:p.name||p.title||p.productName||`Product ${i+1}`,
        category:p.category||"Lifestyle",price:Number(p.price??p.unitPrice??0),description:p.description||"A thoughtful everyday essential.",
        emoji:p.emoji||"🛍️",bg:p.bg||"#e4e9df",tag:p.tag||"FEATURED"}));
      products.splice(0,products.length,...mapped);
    }
  }catch(e){console.warn("Products API not available; using existing catalogue:",e);}
  renderProducts();
}
async function saveCartLine(x){
  return api("/cart",{method:"POST",body:JSON.stringify({userId:DEMO_USER_ID,productId:x.product.id,quantity:x.quantity})});
}
async function loadCart(){
  try{
    const d=await api(`/cart?userId=${encodeURIComponent(DEMO_USER_ID)}`),rows=listFrom(d,["cart","items","Items"]);
    const restored=rows.map(row=>{
      const p=products.find(p=>p.id===String(row.productId));
      return p&&Number(row.quantity)>0?{product:p,quantity:Number(row.quantity)}:null;
    }).filter(Boolean);
    if(restored.length)state.cart=restored;
    renderCart();
  }catch(e){console.warn("Cart GET failed; local cart remains available:",e);}
}

productGrid.addEventListener("click",async e=>{
  const b=e.target.closest("[data-add]");if(!b)return;
  const p=products.find(x=>x.id===b.dataset.add);if(!p)return;
  let x=state.cart.find(x=>x.product.id===p.id);
  if(x)x.quantity++;else{x={product:p,quantity:1};state.cart.push(x);}
  renderCart();toast(`${p.name} added to cart`);
  try{await saveCartLine(x);}catch(err){console.error(err);toast("Added locally, but POST /cart failed.");}
});
$("#category-filters").addEventListener("click",e=>{
  const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;
  document.querySelectorAll(".filter-button").forEach(x=>x.classList.toggle("active",x===b));renderProducts();
});
$("#search-input").addEventListener("input",e=>{state.search=e.target.value;renderProducts();});
$("#cart-items").addEventListener("click",async e=>{
  const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");let changed=null;
  if(q){const x=state.cart.find(x=>x.product.id===q.dataset.qty);if(!x)return;x.quantity+=Number(q.dataset.change);
    if(x.quantity<=0)state.cart=state.cart.filter(y=>y!==x);else changed=x;
  }else if(r){state.cart=state.cart.filter(x=>x.product.id!==r.dataset.remove);}else return;
  renderCart();
  if(changed)try{await saveCartLine(changed);}catch(err){toast("Cart changed locally; API sync failed.");}
  else toast("Removed locally. Persistent removal needs a DELETE /cart route.");
});
$("#open-cart").addEventListener("click",openCart);$("#close-cart").addEventListener("click",closeCart);
$("#drawer-backdrop").addEventListener("click",closeCart);$("#continue-shopping").addEventListener("click",closeCart);
$("#checkout-button").addEventListener("click",()=>{if(state.cart.length)$("#checkout-dialog").showModal();});

// Add an order-history panel without changing index.html.
async function loadOrders(){
  let section=$("#order-history");
  if(!section){
    section=document.createElement("section");section.id="order-history";section.className="shop-section";
    section.innerHTML='<div class="section-heading"><div><p class="eyebrow">YOUR ACCOUNT</p><h2>Recent orders</h2></div><p class="result-count" id="orders-status">Loading…</p></div><div id="orders-list"></div>';
    $(".site-footer").before(section);
  }
  try{
    const d=await api(`/orders?userId=${encodeURIComponent(DEMO_USER_ID)}`),orders=listFrom(d,["orders","items","Items"]);
    $("#orders-status").textContent=`${orders.length} order(s)`;
    $("#orders-list").innerHTML=orders.length?orders.map(o=>`
      <article class="product-card" style="margin:12px 0;padding:18px"><strong>Order ${o.orderId||""}</strong>
      <p>${o.status||"PLACED"} · ${money(o.totalAmount)}</p><p>${o.createdAt?new Date(o.createdAt).toLocaleString():""}</p></article>`).join(""):`<p class="empty-results">No orders found for ${DEMO_USER_ID} yet.</p>`;
  }catch(e){$("#orders-status").textContent="Orders unavailable";$("#orders-list").textContent=e.message;}
}

$("#checkout-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!e.currentTarget.reportValidity()||!state.cart.length)return;
  const button=e.currentTarget.querySelector('button[type="submit"]');button.disabled=true;button.textContent="Placing order…";
  const items=state.cart.map(x=>({productId:x.product.id,quantity:x.quantity}));
  const totalAmount=state.cart.reduce((s,x)=>s+x.product.price*x.quantity,0);
  try{
    for(const x of state.cart)await saveCartLine(x);
    const result=await api("/orders",{method:"POST",body:JSON.stringify({userId:DEMO_USER_ID,items,totalAmount})});
    $("#checkout-dialog").close();closeCart();state.cart=[];renderCart();e.currentTarget.reset();
    toast(result.message||"Order placed successfully!");await loadOrders();
  }catch(err){console.error("Checkout failed:",err);toast(`Order failed: ${err.message}`);}
  finally{button.disabled=false;button.innerHTML='Place demo order <span>→</span>';}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart();});
$("#year").textContent=new Date().getFullYear();
renderProducts();renderCart();
(async()=>{await loadProducts();await loadCart();await loadOrders();})();
