const products = {
  1:{name:"Noir Tailored Blazer",price:145000,img:"https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=300&q=80"},
  2:{name:"Sand Relaxed Shirt",price:78000,img:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=300&q=80"},
  3:{name:"Studio Slip Dress",price:96000,img:"https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=300&q=80"},
  4:{name:"Essential Overshirt",price:88000,img:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=300&q=80"},
  5:{name:"Structured Tote",price:72000,img:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=300&q=80"},
  6:{name:"Wide-Leg Trouser",price:82000,img:"https://images.unsplash.com/photo-1506629905607-d9c297d7c1a7?auto=format&fit=crop&w=300&q=80"}
};
let cart = JSON.parse(localStorage.getItem("veloura-cart") || "[]");
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const money=n=>"₦"+n.toLocaleString("en-NG");
function save(){localStorage.setItem("veloura-cart",JSON.stringify(cart));renderCart()}
function renderCart(){
  $("#cartCount").textContent=cart.length;
  const box=$("#cartItems");
  if(!cart.length){box.innerHTML='<p class="empty">Your bag is empty.</p>';$("#subtotal").textContent="₦0";return}
  let total=0;
  box.innerHTML=cart.map((id,i)=>{const p=products[id];total+=p.price;return `<div class="cart-row"><img src="${p.img}" alt="${p.name}"><div><h3>${p.name}</h3><p>${money(p.price)}</p><button class="remove" data-index="${i}">REMOVE</button></div></div>`}).join("");
  $("#subtotal").textContent=money(total);
  $$(".remove").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.index,1);save()});
}
function openCart(){ $("#cartDrawer").classList.add("open");$("#overlay").classList.add("show") }
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show") }
$$(".add-product").forEach(btn=>btn.addEventListener("click",()=>{cart.push(+btn.dataset.id);save();openCart();toast()}));
$("#cartBtn").onclick=openCart;$("#closeCart").onclick=closeCart;$("#overlay").onclick=closeCart;
$("#menuBtn").onclick=()=>$("#mobileNav").classList.toggle("open");
$$(".mobile-nav a").forEach(a=>a.onclick=()=>$("#mobileNav").classList.remove("open"));
$$(".filter").forEach(btn=>btn.onclick=()=>{ $$(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");const f=btn.dataset.filter;$$(".product-card").forEach(c=>c.classList.toggle("hidden",f!=="all"&&c.dataset.category!==f))});
$("#searchBtn").onclick=()=>{$("#searchPanel").classList.add("open");setTimeout(()=>$("#searchInput").focus(),50)};
$("#closeSearch").onclick=()=>$("#searchPanel").classList.remove("open");
$("#searchInput").oninput=e=>{const q=e.target.value.toLowerCase();$$(".product-card").forEach(c=>c.classList.toggle("hidden",q && !c.innerText.toLowerCase().includes(q)))};
$("#newsletterForm").onsubmit=e=>{e.preventDefault();e.target.reset();toast("You're on the list")};
$("#checkoutBtn").onclick=()=>alert("Connect this button to your preferred checkout provider (Stripe, Paystack, Flutterwave, Shopify, etc.) before taking live payments.");
function toast(msg="Added to bag"){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
renderCart();
