// ======= Auth gate =======
async function requireAuth(){
  const r = await fetch('api/session.php');
  const d = await r.json();
  if(!d.authenticated){
    window.location.href = 'login.html';
  }else{
    // If attendant, lock attendantName to username
    if(d.role === 'attendant'){
      const att = document.getElementById('attendantName');
      if(att){
        att.value = d.username;
        att.readOnly = true;
        att.title = 'Logged-in attendant';
      }
    }
  }
  return d;
}

// ======= Data (base prices in USD) =======
const menuItems = {
  cafe: [
    { name: "Espresso", price: 3, img: "https://picsum.photos/seed/espresso/600/400", type: "veg" },
    { name: "Cappuccino", price: 4, img: "https://picsum.photos/seed/cappuccino/600/400", type: "veg" },
    { name: "Latte", price: 4.5, img: "https://picsum.photos/seed/latte/600/400", type: "veg" }
  ],
  drinks: [
    { name: "Orange Juice", price: 5, img: "https://picsum.photos/seed/oj/600/400", type: "veg" },
    { name: "Mango Smoothie", price: 6, img: "https://picsum.photos/seed/mango/600/400", type: "veg" }
  ],
  food: {
    snacks: [
      { name: "Veg Samosa", price: 2, img: "https://picsum.photos/seed/samosa/600/400", type: "veg" },
      { name: "Chicken Wings", price: 6, img: "https://picsum.photos/seed/wings/600/400", type: "non-veg" },
      { name: "French Fries", price: 3, img: "https://picsum.photos/seed/fries/600/400", type: "veg" }
    ],
    main: [
      { name: "Paneer Butter Masala", price: 8, img: "https://picsum.photos/seed/paneer/600/400", type: "veg" },
      { name: "Grilled Fish", price: 12, img: "https://picsum.photos/seed/fish/600/400", type: "non-veg" },
      { name: "Beef Steak", price: 14, img: "https://picsum.photos/seed/steak/600/400", type: "non-veg" }
    ]
  }
};

// ======= State =======
const DEFAULT_RATES = { USD: 1, MWK: 1700, ZAR: 18 };
let rates = JSON.parse(localStorage.getItem("rates") || "null") || DEFAULT_RATES;

let currentCategory = "cafe";
let currentCurrency = localStorage.getItem("currency") || "USD";
let currentTable = localStorage.getItem("currentTable") || "Table 1";

// Each table keeps: {order:[], attendant:"", customerName:"", customerPhone:""}
let tableState = JSON.parse(localStorage.getItem("tableState") || "null") || {};

// ======= Helpers =======
const $ = (s)=>document.querySelector(s);
const $$ = (s)=>document.querySelectorAll(s);

function fmt(n){
  const cur = currentCurrency;
  const amount = n * (rates[cur] || 1);
  const symbol = cur === "USD" ? "$" : (cur === "MWK" ? "MWK " : "R ");
  return `${symbol}${amount.toFixed(2)}`;
}

function saveState(){
  localStorage.setItem("tableState", JSON.stringify(tableState));
  localStorage.setItem("currency", currentCurrency);
  localStorage.setItem("rates", JSON.stringify(rates));
  localStorage.setItem("currentTable", currentTable);
}

function getTable(t){
  if(!tableState[t]) tableState[t] = { order:[], attendant:"", customerName:"", customerPhone:"" };
  return tableState[t];
}

// ======= Rendering =======
function renderMenu(items){
  const container = $("#menu-items");
  container.innerHTML = "";
  items.forEach((item)=>{
    const card = document.createElement("div");
    card.className = "menu-item";
    card.innerHTML = `
      <img src="${item.img}" alt="${item.name}"/>
      <div class="row">
        <h2><span class="veg-indicator ${item.type==="veg"?"veg":"non-veg"}"></span>${item.name}</h2>
        <div class="price">${fmt(item.price)}</div>
      </div>`;
    card.addEventListener("click", ()=> addToOrder(item.name, item.price, item.type));
    container.appendChild(card);
  });
}

function updateOrderSummary(){
  $("#summaryTableName").textContent = currentTable;
  const tbody = $("#order-table tbody");
  tbody.innerHTML = "";
  const order = getTable(currentTable).order;
  let grand = 0;
  order.forEach((line, idx)=>{
    const total = line.price * line.qty;
    grand += total;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${line.name}</td>
      <td>
        <div class="qty-controls">
          <button class="qty-btn" data-idx="${idx}" data-action="dec">−</button>
          <span>${line.qty}</span>
          <button class="qty-btn" data-idx="${idx}" data-action="inc">+</button>
        </div>
      </td>
      <td>${fmt(line.price)}</td>
      <td>${fmt(total)}</td>
      <td><button class="remove-btn" data-idx="${idx}" data-action="remove">Remove</button></td>`;
    tbody.appendChild(tr);
  });
  $("#grand-total").textContent = `Grand Total: ${fmt(grand)}`;

  // Wire qty buttons
  tbody.querySelectorAll(".qty-btn, .remove-btn").forEach(btn=>{
    const idx = +btn.dataset.idx;
    const action = btn.dataset.action;
    btn.addEventListener("click", ()=>{
      if(action==="inc") changeQty(idx, +1);
      if(action==="dec") changeQty(idx, -1);
      if(action==="remove") removeLine(idx);
    });
  });
}

// ======= Ordering =======
function addToOrder(name, price, type){
  const order = getTable(currentTable).order;
  const found = order.find(l=>l.name===name);
  if(found){ found.qty += 1; }
  else { order.push({ name, price, qty:1, type }); }
  saveState(); updateOrderSummary();
}

function changeQty(idx, delta){
  const order = getTable(currentTable).order;
  if(!order[idx]) return;
  order[idx].qty = Math.max(0, order[idx].qty + delta);
  if(order[idx].qty === 0) order.splice(idx,1);
  saveState(); updateOrderSummary();
}

function removeLine(idx){
  const order = getTable(currentTable).order;
  order.splice(idx,1);
  saveState(); updateOrderSummary();
}

function clearOrder(){
  getTable(currentTable).order = [];
  saveState(); updateOrderSummary();
}

// ======= Category/Subcategory =======
function showCategory(cat){
  currentCategory = cat;
  const subnav = $("#food-subcategories");
  if(cat === "food"){
    subnav.classList.remove("hidden");
    renderMenu(menuItems.food.snacks);
  } else {
    subnav.classList.add("hidden");
    renderMenu(menuItems[cat]);
  }
}
function showSubcategory(sub){
  renderMenu(menuItems.food[sub]);
}

// ======= Panel Toggle =======
function hideOrderPanel(){
  $("#order-panel").classList.add("hidden");
  $("#show-summary-btn").classList.remove("hidden");
}
function showOrderPanel(){
  $("#order-panel").classList.remove("hidden");
  $("#show-summary-btn").classList.add("hidden");
}

// ======= Currency =======
function handleCurrencyChange(){
  currentCurrency = $("#currencySelect").value;
  $("#rateGroup").style.display = currentCurrency === "USD" ? "none" : "flex";
  $("#customRate").value = rates[currentCurrency] || (currentCurrency==="MWK"?1700:18);
  saveState();
  if(currentCategory==="food") renderMenu(menuItems.food.snacks);
  else renderMenu(menuItems[currentCategory]);
  updateOrderSummary();
}

function handleRateChange(){
  const val = parseFloat($("#customRate").value);
  if(!Number.isFinite(val) || val<=0) return;
  rates[currentCurrency] = val;
  saveState();
  if(currentCategory==="food") renderMenu(menuItems.food.snacks);
  else renderMenu(menuItems[currentCategory]);
  updateOrderSummary();
}

// ======= Table / Details =======
function populateTables(){
  const sel = $("#tableSelect");
  sel.innerHTML = "";
  for(let i=1;i<=12;i++){
    const t = `Table ${i}`;
    const opt = document.createElement("option");
    opt.value = t; opt.textContent = t;
    sel.appendChild(opt);
  }
  sel.value = currentTable;
}

function handleTableChange(){
  currentTable = $("#tableSelect").value;
  const t = getTable(currentTable);
  $("#attendantName").value = t.attendant;
  $("#customerName").value = t.customerName;
  $("#customerPhone").value = t.customerPhone;
  saveState();
  updateOrderSummary();
}

function handleDetailInput(){
  const t = getTable(currentTable);
  t.attendant = $("#attendantName").value.trim();
  t.customerName = $("#customerName").value.trim();
  t.customerPhone = $("#customerPhone").value.trim();
  saveState();
}

// ======= Backend calls =======
async function upsertCustomer(baseUrl, name, phone){
  const res = await fetch(baseUrl + "upsert_customer.php", {
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body: JSON.stringify({ name, phone })
  });
  return res.json();
}

async function createOrder(baseUrl, payload){
  const res = await fetch(baseUrl + "create_order.php", {
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function confirmOrder(){
  const t = getTable(currentTable);
  if(t.order.length === 0){ alert("No items selected!"); return; }
  if(!t.attendant){ alert("Please enter attendant name."); return; }
  if(!t.customerName || !t.customerPhone){ alert("Please enter customer name and mobile."); return; }

  try{
    const baseUrl = "e-menu-cafe/api/";
    const { customer_id } = await upsertCustomer(baseUrl, t.customerName, t.customerPhone);
    const grand = t.order.reduce((s,l)=> s + l.price*l.qty, 0);
    const payload = {
      table_name: currentTable,
      attendant_name: t.attendant,
      customer_id, customer_name: t.customerName, customer_phone: t.customerPhone,
      currency: currentCurrency,
      rate: rates[currentCurrency] || 1,
      grand_total_usd: grand,
      items: t.order.map(l=>({ name:l.name, qty:l.qty, unit_price_usd:l.price, type:l.type }))
    };
    const res = await createOrder(baseUrl, payload);
    if(res.success){
      alert("Order confirmed and saved!");
      clearOrder();
    }else{
      alert("Failed to save order: " + (res.message || "Unknown error"));
    }
  }catch(e){
    alert("Error: " + e.message);
  }
}

// ======= QR Modal =======
let qrInstance = null;
function openQrModal(){
  $("#qrModal").classList.remove("hidden");
  if(!qrInstance && window.QRCode){
    qrInstance = new QRCode(document.getElementById("qrContainer"), {
      text: $("#qrUrl").value,
      width: 256,
      height: 256
    });
  }
}
function closeQrModal(){
  $("#qrModal").classList.add("hidden");
}
function generateQr(){
  if(!window.QRCode){ alert("qrcode.min.js not found. Please place it in assets/."); return; }
  const url = $("#qrUrl").value.trim();
  if(!url){ alert("Enter a URL"); return; }
  $("#qrContainer").innerHTML = "";
  qrInstance = new QRCode(document.getElementById("qrContainer"), {
    text: url, width: 256, height:256
  });
  setTimeout(()=>{
    const img = $("#qrContainer").querySelector("img") || $("#qrContainer").querySelector("canvas");
    if(img){
      const dataUrl = img.toDataURL ? img.toDataURL("image/png") : img.src;
      const a = $("#downloadQr");
      a.href = dataUrl;
    }
  }, 300);
}

// ======= Logout =======
async function doLogout(){
  await fetch('api/logout.php');
  window.location.href = 'login.html';
}

// ======= Init =======
document.addEventListener("DOMContentLoaded", async ()=>{
  // Require login
  await requireAuth();

  // Tables & details
  populateTables();
  $("#tableSelect").addEventListener("change", handleTableChange);
  $("#attendantName").addEventListener("input", handleDetailInput);
  $("#customerName").addEventListener("input", handleDetailInput);
  $("#customerPhone").addEventListener("input", handleDetailInput);

  // Currency
  $("#currencySelect").value = currentCurrency;
  $("#currencySelect").addEventListener("change", handleCurrencyChange);
  $("#customRate").addEventListener("input", handleRateChange);
  if(currentCurrency!=="USD"){
    $("#rateGroup").style.display = "flex";
    $("#customRate").value = rates[currentCurrency] || 1700;
  }

  // Categories
  $$(".category-btn").forEach(btn=> btn.addEventListener("click", ()=> showCategory(btn.dataset.cat)));
  $$(".subcategory-btn").forEach(btn=> btn.addEventListener("click", ()=> showSubcategory(btn.dataset.sub)));

  // Summary toggle
  $("#hide-summary-btn").addEventListener("click", hideOrderPanel);
  $("#show-summary-btn").addEventListener("click", showOrderPanel);
  $("#cancel-btn").addEventListener("click", clearOrder);
  $("#confirm-btn").addEventListener("click", confirmOrder);

  // QR
  $("#qrBtn").addEventListener("click", openQrModal);
  $("#closeQr").addEventListener("click", closeQrModal);
  $("#generateQr").addEventListener("click", generateQr);

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', doLogout);

  // Initial render
  showCategory("cafe");
  updateOrderSummary();
});
