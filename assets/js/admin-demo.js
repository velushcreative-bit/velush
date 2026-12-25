(() => {
  "use strict";

  // DEMO ONLY: credentials are intentionally visible in source. This is not authentication.
  const DEMO_USERNAME = "admin";
  const DEMO_PASSWORD = "1234";
  const DATA_KEY = "velush-admin-demo-data-v1";
  const SESSION_KEY = "velush-admin-demo-session-v1";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const money = (value) => "৳" + new Intl.NumberFormat("en-BD", {maximumFractionDigits:0}).format(Number(value || 0));
  const dateText = (value) => new Date(value + "T00:00:00").toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
  const seed = {
    orders: [
      {id:"VLS-26031",customer:"Mira Hasan",phone:"01••• ••• 421",product:"Essential Tee · Black",photo:"👕",date:"2026-12-25",payment:"COD",amount:1250,status:"Shipped"},
      {id:"VLS-26030",customer:"Rafi Ahmed",phone:"01••• ••• 682",product:"Signature Polo · Sand",photo:"👔",date:"2026-12-25",payment:"COD",amount:1850,status:"Need Pay"},
      {id:"VLS-26029",customer:"Nusrat Jahan",phone:"01••• ••• 195",product:"Cubon Shirt · Olive",photo:"🧥",date:"2026-12-24",payment:"COD",amount:2250,status:"Need Ship"},
      {id:"VLS-26028",customer:"Adnan Karim",phone:"01••• ••• 840",product:"Essential Tee · White",photo:"👕",date:"2026-12-24",payment:"COD",amount:950,status:"Delivered"},
      {id:"VLS-26027",customer:"Tania Rahman",phone:"01••• ••• 311",product:"Classic Punjabi · Ivory",photo:"🥻",date:"2026-12-23",payment:"COD",amount:2650,status:"Cancelled"},
      {id:"VLS-26026",customer:"Samiul Islam",phone:"01••• ••• 754",product:"Signature Polo · Black",photo:"👔",date:"2026-12-22",payment:"COD",amount:1650,status:"Need Pay"},
      {id:"VLS-26025",customer:"Maliha Noor",phone:"01••• ••• 029",product:"Everyday Shirt · Stone",photo:"👕",date:"2026-12-21",payment:"COD",amount:1950,status:"Delivered"}
    ],
    products: [
      {id:"P-001",name:"Essential Tee · Black",category:"T-shirts",sku:"VLS-TEE-BLK",price:950,stock:42,status:"Active",icon:"👕"},
      {id:"P-002",name:"Essential Tee · White",category:"T-shirts",sku:"VLS-TEE-WHT",price:950,stock:28,status:"Active",icon:"👕"},
      {id:"P-003",name:"Signature Polo · Sand",category:"Polo T-shirts",sku:"VLS-POL-SND",price:1650,stock:9,status:"Active",icon:"👔"},
      {id:"P-004",name:"Cubon Shirt · Olive",category:"Cubon Shirts",sku:"VLS-CUB-OLV",price:2250,stock:3,status:"Active",icon:"🧥"},
      {id:"P-005",name:"Classic Punjabi · Ivory",category:"Punjabi",sku:"VLS-PUN-IVR",price:2650,stock:0,status:"Draft",icon:"🥻"}
    ],
    activity: ["Demo workspace opened","Order VLS-26031 marked Shipped","Stock review completed","Product catalogue viewed"]
  };
  const loadData = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(DATA_KEY) || "null");
      if (saved && Array.isArray(saved.orders) && Array.isArray(saved.products)) return saved;
    } catch (error) { console.warn("Could not read demo data.", error); }
    return structuredClone(seed);
  };
  let data = loadData();
  let page = "dashboard";
  let orderFilter = "all";
  let notificationFilter = "all";
  let orderSearch = "";
  let currentOrderId = null;
  let toastTimer = null;

  const saveData = () => {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); }
    catch (error) { showToast("Browser storage is unavailable. Changes may not persist."); }
  };
  const showToast = (message) => {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2400);
  };
  const showLogin = () => {
    $("#login-screen").hidden = false;
    $("#admin-app").hidden = true;
    $("#login-form").reset();
    $("#login-message").textContent = "";
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) {}
  };
  const showApp = () => {
    $("#login-screen").hidden = true;
    $("#admin-app").hidden = false;
    renderNotifications();
    goTo("dashboard");
  };
  const openAppIfSession = () => {
    try { if (sessionStorage.getItem(SESSION_KEY) === "active") showApp(); }
    catch (error) {}
  };
  const setNav = () => {
    $$("[data-page]").forEach((button) => {
      const active = button.dataset.page === page;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current","page");
      else button.removeAttribute("aria-current");
    });
    const names = {dashboard:"Dashboard",orders:"Orders Data",products:"Product List",customers:"Customers",finance:"Finance",messages:"Messages",calendar:"Calendar",reports:"Reports",history:"Activity History",support:"Help & Support"};
    $("#topbar-title").textContent = names[page] || "Dashboard";
    $("#open-order-count").textContent = String(data.orders.filter((o) => !["Delivered","Cancelled"].includes(o.status)).length);
  };
  const heading = (title, subtitle, action) => '<div class="page-heading"><div><p class="breadcrumb">VELUSH <span> / </span> ADMINISTRATION</p><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+(action || "")+'</div>';
  const badge = (status) => '<span class="status-badge '+String(status).toLowerCase().replace(/[^a-z]+/g,"-")+'">'+escapeHtml(status)+'</span>';
  const orderTable = (orders, showManage = true) => {
    if (!orders.length) return '<div class="empty-note">No demo orders match this view.</div>';
    return '<div class="table-wrap"><table class="data-table"><thead><tr><th>Order ID</th><th>Customer</th><th>Product</th><th>Date</th><th>Payment</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>'+
      orders.map((o) => '<tr><td>#'+escapeHtml(o.id)+'</td><td><span class="customer-cell"><strong>'+escapeHtml(o.customer)+'</strong><small>'+escapeHtml(o.phone)+'</small></span></td><td><span class="order-product"><span class="order-product-icon">'+escapeHtml(o.photo)+'</span>'+escapeHtml(o.product)+'</span></td><td>'+dateText(o.date)+'</td><td>'+escapeHtml(o.payment)+'</td><td><strong>'+money(o.amount)+'</strong></td><td>'+badge(o.status)+'</td><td>'+(showManage?'<button class="table-action" data-manage-order="'+escapeHtml(o.id)+'">Manage →</button>':'—')+'</td></tr>').join("")+
      '</tbody></table></div>';
  };
  const recentOrders = () => data.orders.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  const computeStats = () => {
    const delivered = data.orders.filter((o)=>o.status==="Delivered");
    const revenue = delivered.reduce((s,o)=>s+Number(o.amount),0);
    const customers = new Set(data.orders.map((o)=>o.phone)).size;
    const repeats = data.orders.length - customers;
    const repeatRate = data.orders.length ? Math.round(repeats / data.orders.length * 100) : 0;
    return {revenue,orders:data.orders.length,customers,repeatRate,needPay:data.orders.filter((o)=>o.status==="Need Pay").length,shipped:data.orders.filter((o)=>o.status==="Shipped").length,cancelled:data.orders.filter((o)=>o.status==="Cancelled").length};
  };
  const chart = () => '<div class="chart-wrap"><svg viewBox="0 0 600 190" role="img" aria-label="Demo weekly sales chart"><defs><linearGradient id="blueFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a91e7" stop-opacity=".25"/><stop offset="1" stop-color="#4a91e7" stop-opacity="0"/></linearGradient></defs><g stroke="#edf1f5" stroke-width="1"><path d="M40 24H585M40 62H585M40 100H585M40 138H585M40 176H585"/></g><g fill="#99a4b1" font-size="9"><text x="4" y="27">৳50k</text><text x="4" y="65">৳40k</text><text x="4" y="103">৳30k</text><text x="4" y="141">৳20k</text><text x="4" y="179">৳10k</text><text x="45" y="189">Sun</text><text x="130" y="189">Mon</text><text x="215" y="189">Tue</text><text x="300" y="189">Wed</text><text x="385" y="189">Thu</text><text x="470" y="189">Fri</text><text x="555" y="189">Sat</text></g><path d="M40 135 C90 125 105 92 160 102 S220 131 255 95 S325 112 370 85 S430 102 470 48 S535 45 585 33 L585 178 L40 178Z" fill="url(#blueFill)"/><path d="M40 135 C90 125 105 92 160 102 S220 131 255 95 S325 112 370 85 S430 102 470 48 S535 45 585 33" fill="none" stroke="#4389df" stroke-width="3" stroke-linecap="round"/><path d="M40 115 C90 94 130 120 170 111 S225 87 260 106 S330 67 375 76 S435 61 475 74 S535 85 585 65" fill="none" stroke="#25b66e" stroke-width="3" stroke-linecap="round"/></svg></div><div class="chart-legend"><span><i class="legend-dot"></i>Order value</span><span><i class="legend-dot green"></i>Orders completed</span></div>';
  const topProducts = () => {
    const list = data.products.slice().sort((a,b)=>b.stock-a.stock).slice(0,4);
    return '<div class="top-products">'+list.map((p,i)=>'<div class="top-product"><span class="product-rank">0'+(i+1)+'.</span><span class="product-thumb">'+escapeHtml(p.icon)+'</span><span><strong>'+escapeHtml(p.name)+'</strong><small>'+escapeHtml(p.category)+'</small></span><b>'+p.stock+' left</b></div>').join("")+'</div>';
  };
  const renderDashboard = () => {
    const s=computeStats();
    $("#view-root").innerHTML = heading("Good evening, Admin.","Here’s what’s happening with your VELUSH store today.",'<button class="outline-button" id="reset-demo">↻ Reset demo data</button>')+
      '<section class="kpi-grid" aria-label="Store summary">'+
      '<article class="kpi-card blue"><div class="kpi-label">Total revenue <span class="kpi-icon">৳</span></div><strong class="kpi-value">'+money(s.revenue)+'</strong><small class="kpi-note">From delivered demo orders</small></article>'+
      '<article class="kpi-card green"><div class="kpi-label">Total orders <span class="kpi-icon">▣</span></div><strong class="kpi-value">'+s.orders+'</strong><small class="kpi-note">'+s.needPay+' need payment</small></article>'+
      '<article class="kpi-card amber"><div class="kpi-label">New customers <span class="kpi-icon">♙</span></div><strong class="kpi-value">'+s.customers+'</strong><small class="kpi-note">Demo customer records</small></article>'+
      '<article class="kpi-card red"><div class="kpi-label">Repeat purchase rate <span class="kpi-icon">↗</span></div><strong class="kpi-value">'+s.repeatRate+'%</strong><small class="kpi-note">Based on demo order rows</small></article></section>'+
      '<section class="dashboard-grid"><article class="panel-card"><div class="panel-head"><h2>Sales report</h2><small>Illustrative weekly trend</small></div>'+chart()+'</article><article class="panel-card"><div class="panel-head"><h2>Top product stock</h2><small>Demo inventory</small></div>'+topProducts()+'</article></section>'+
      '<section class="dashboard-grid"><article class="panel-card order-summary-card"><div><div class="panel-head"><h2>Order summary</h2><small>Current sample orders</small></div><div class="donut"><strong>100%</strong></div><div class="donut-legend"><span>Shipped / delivered</span><span>In progress</span><span>Needs action</span></div></div></article><article class="panel-card"><div class="panel-head"><h2>Quick actions</h2><small>Demo workspace</small></div><div class="top-products"><button class="small-button" data-go="orders">Review orders →</button><button class="small-button" data-go="products">Manage products →</button><button class="small-button" data-go="reports">View reports →</button></div></article></section>'+
      '<section class="panel-card table-card"><div class="panel-head"><h2>Recent orders</h2><button class="small-button" data-go="orders">View all orders →</button></div>'+orderTable(recentOrders())+'</section>';
    $("#reset-demo").addEventListener("click",resetDemo);
    $$("#view-root [data-go]").forEach((b)=>b.addEventListener("click",()=>goTo(b.dataset.go)));
    bindManageButtons();
  };
  const renderOrders = () => {
    const filters = [{id:"all",label:"All Orders"},{id:"need-pay",label:"Need Pay"},{id:"need-ship",label:"Need Ship"},{id:"cancelled",label:"Cancelled"}];
    let filtered=data.orders.slice().sort((a,b)=>b.date.localeCompare(a.date));
    if(orderFilter==="need-pay")filtered=filtered.filter((o)=>o.status==="Need Pay");
    if(orderFilter==="need-ship")filtered=filtered.filter((o)=>o.status==="Need Ship"||o.status==="New");
    if(orderFilter==="cancelled")filtered=filtered.filter((o)=>o.status==="Cancelled");
    if(orderSearch){const q=orderSearch.toLowerCase();filtered=filtered.filter((o)=>[o.id,o.customer,o.product,o.phone,o.status].join(" ").toLowerCase().includes(q));}
    const range = $("#order-range") ? $("#order-range").value : "recent";
    if(range==="today")filtered=filtered.filter((o)=>o.date==="2026-12-25");
    if(range==="recent")filtered=filtered.slice(0,6);
    $("#view-root").innerHTML=heading("Orders Data","Today, 25 December 2026 · Manage customer orders and fulfilment.")+
      '<section class="kpi-grid"><article class="kpi-card blue"><div class="kpi-label">All orders</div><strong class="kpi-value">'+data.orders.length+'</strong><small class="kpi-note">All demo records</small></article><article class="kpi-card amber"><div class="kpi-label">Need to pay</div><strong class="kpi-value">'+data.orders.filter((o)=>o.status==="Need Pay").length+'</strong><small class="kpi-note">Cash on Delivery pending</small></article><article class="kpi-card green"><div class="kpi-label">Shipped</div><strong class="kpi-value">'+data.orders.filter((o)=>o.status==="Shipped").length+'</strong><small class="kpi-note">On the way</small></article><article class="kpi-card red"><div class="kpi-label">Cancelled</div><strong class="kpi-value">'+data.orders.filter((o)=>o.status==="Cancelled").length+'</strong><small class="kpi-note">Cancelled demo orders</small></article></section>'+
      '<div class="orders-tabs" role="tablist" aria-label="Filter orders">'+filters.map((f)=>'<button class="'+(orderFilter===f.id?'active':'')+'" data-order-filter="'+f.id+'" role="tab" aria-selected="'+(orderFilter===f.id)+'">'+f.label+'</button>').join("")+'</div>'+
      '<section class="orders-filter-card"><div class="filter-grid"><label>Search order<input id="order-search" type="search" placeholder="Search by order, customer or product..." value="'+escapeHtml(orderSearch)+'"></label><label>Order date<select id="order-range"><option value="recent" '+(range==="recent"?"selected":"")+'>Recent orders</option><option value="today" '+(range==="today"?"selected":"")+'>Today</option><option value="all" '+(range==="all"?"selected":"")+'>All dates</option></select></label></div></section>'+
      '<section class="panel-card table-card"><div class="panel-head"><h2>Order list</h2><small>Showing '+filtered.length+' of '+data.orders.length+' demo orders</small></div>'+orderTable(filtered)+'</section>'+
      '<p class="kpi-note">All displayed order and customer records are fictional sample data stored only in this browser.</p>';
    $$("[data-order-filter]").forEach((b)=>b.addEventListener("click",()=>{orderFilter=b.dataset.orderFilter;renderOrders();}));
    $("#order-search").addEventListener("input",(e)=>{orderSearch=e.target.value;const pos=e.target.selectionStart;renderOrders();const next=$("#order-search");next.focus();next.setSelectionRange(pos,pos);});
    $("#order-range").addEventListener("change",renderOrders);
    bindManageButtons();
  };
  const bindManageButtons = () => $$("#view-root [data-manage-order]").forEach((b)=>b.addEventListener("click",()=>openOrder(b.dataset.manageOrder)));
  const renderProducts = () => {
    $("#view-root").innerHTML=heading("Product List","Review the demo product catalogue and stock levels.",'<button class="green-button" id="add-product">＋ Add product</button>')+
      '<div class="toolbar-row"><input class="toolbar-search" id="product-search" placeholder="Search product or SKU..." aria-label="Search products"></div>'+
      '<section class="panel-card table-card"><div id="product-table"></div></section>';
    const paint=()=>{
      const q=$("#product-search").value.toLowerCase();
      const list=data.products.filter((p)=>[p.name,p.sku,p.category].join(" ").toLowerCase().includes(q));
      $("#product-table").innerHTML='<div class="table-wrap"><table class="data-table"><thead><tr><th>Product</th><th>Category</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th>Action</th></tr></thead><tbody>'+list.map((p)=>'<tr><td><span class="order-product"><span class="order-product-icon">'+escapeHtml(p.icon)+'</span>'+escapeHtml(p.name)+'</span></td><td>'+escapeHtml(p.category)+'</td><td>'+escapeHtml(p.sku)+'</td><td>'+money(p.price)+'</td><td><strong>'+p.stock+'</strong></td><td>'+badge(p.status)+'</td><td><button class="table-action" data-edit-product="'+p.id+'">Edit</button></td></tr>').join("")+'</tbody></table></div>';
      $$("[data-edit-product]").forEach((b)=>b.addEventListener("click",()=>openProduct(b.dataset.editProduct)));
    };
    $("#product-search").addEventListener("input",paint);
    $("#add-product").addEventListener("click",()=>openProduct(null));
    paint();
  };
  const renderCustomers = () => {
    const map=new Map();
    data.orders.forEach((o)=>{if(!map.has(o.phone))map.set(o.phone,{name:o.customer,phone:o.phone,count:0,total:0,last:o.date});const c=map.get(o.phone);c.count++;c.total+=Number(o.amount);if(o.date>c.last)c.last=o.date;});
    const list=Array.from(map.values()).sort((a,b)=>b.last.localeCompare(a.last));
    $("#view-root").innerHTML=heading("Customers","Customer details derived from fictional demo orders.")+'<section class="simple-grid"><article class="simple-card"><small>Total customers</small><strong>'+list.length+'</strong><p>Sample customer profiles</p></article><article class="simple-card"><small>Repeat customers</small><strong>'+list.filter((c)=>c.count>1).length+'</strong><p>More than one demo order</p></article><article class="simple-card"><small>Order records</small><strong>'+data.orders.length+'</strong><p>Local preview data</p></article></section><h2 class="section-title">Customer directory</h2><section class="panel-card table-card"><div class="table-wrap"><table class="data-table"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Total order value</th><th>Last order</th></tr></thead><tbody>'+list.map((c)=>'<tr><td>'+escapeHtml(c.name)+'</td><td>'+escapeHtml(c.phone)+'</td><td>'+c.count+'</td><td>'+money(c.total)+'</td><td>'+dateText(c.last)+'</td></tr>').join("")+'</tbody></table></div></section>';
  };
  const renderFinance = () => {
    const paid=data.orders.filter((o)=>o.status==="Delivered").reduce((s,o)=>s+Number(o.amount),0);
    const pending=data.orders.filter((o)=>!["Delivered","Cancelled"].includes(o.status)).reduce((s,o)=>s+Number(o.amount),0);
    $("#view-root").innerHTML=heading("Finance","A sample overview of order values. Not a ledger or accounting report.")+'<section class="simple-grid"><article class="simple-card"><small>Delivered order value</small><strong>'+money(paid)+'</strong><p>Sample delivered orders</p></article><article class="simple-card"><small>Pending collection</small><strong>'+money(pending)+'</strong><p>Uncompleted demo orders</p></article><article class="simple-card"><small>Payment method</small><strong>COD</strong><p>Demo only · No gateway</p></article></section><h2 class="section-title">Transaction history</h2><section class="panel-card table-card">'+orderTable(data.orders.filter((o)=>o.status==="Delivered"||o.status==="Need Pay"),false)+'</section>';
  };
  const renderMessages = () => {
    $("#view-root").innerHTML=heading("Messages","Sample customer conversations. Messaging is not connected.")+'<section class="panel-card"><div class="notice-item"><span class="notice-icon message">✉</span><div class="notice-copy"><strong>Riya S.</strong> asked about the fit of the Essential Tee.<small>Today · Demo message · No reply sent</small></div><button class="small-button" data-message="Riya S.">View</button></div><div class="notice-item"><span class="notice-icon message">✉</span><div class="notice-copy"><strong>Arif M.</strong> asked about delivery outside Dhaka.<small>Yesterday · Demo message · No reply sent</small></div><button class="small-button" data-message="Arif M.">View</button></div></section>';
    $$("[data-message]").forEach((b)=>b.addEventListener("click",()=>showToast("This is a static demo conversation. Messaging will be connected later.")));
  };
  const renderCalendar = () => {
    $("#view-root").innerHTML=heading("Calendar","An illustrative store activity schedule.")+'<section class="simple-grid"><article class="simple-card"><small>Today · 25 Dec</small><strong>3</strong><p>Orders to review</p></article><article class="simple-card"><small>Tomorrow · 26 Dec</small><strong>2</strong><p>Demo delivery follow-ups</p></article><article class="simple-card"><small>This week</small><strong>7</strong><p>Sample order records</p></article></section><h2 class="section-title">Upcoming activity</h2><section class="panel-card"><p>09:30 · Review new COD orders</p><p>12:00 · Check product stock</p><p>15:00 · Prepare shipment handover</p><p>17:00 · Review customer enquiries</p></section>';
  };
  const renderReports = () => {
    const s=computeStats();
    $("#view-root").innerHTML=heading("Reports","Sample operational metrics from the local demo records.",'<button class="outline-button" id="export-orders">↓ Export orders CSV</button>')+'<section class="simple-grid"><article class="simple-card"><small>Orders in sample</small><strong>'+s.orders+'</strong><p>Local demo dataset</p></article><article class="simple-card"><small>Delivered value</small><strong>'+money(s.revenue)+'</strong><p>Not accounting data</p></article><article class="simple-card"><small>Products</small><strong>'+data.products.length+'</strong><p>Sample catalogue</p></article></section><h2 class="section-title">Sales overview</h2><section class="panel-card">'+chart()+'</section>';
    $("#export-orders").addEventListener("click",exportCsv);
  };
  const renderHistory = () => $("#view-root").innerHTML=heading("Activity History","A local activity feed for this prototype.")+'<section class="panel-card">'+data.activity.map((a,i)=>'<div class="notice-item"><span class="notice-icon info">↺</span><div class="notice-copy"><strong>'+escapeHtml(a)+'</strong><small>'+ (i===0?"Just now":(i+1)+" hours ago") +' · Browser demo history</small></div></div>').join("")+'</section>';
  const renderSupport = () => {
    $("#view-root").innerHTML=heading("Help & Support","Prototype information and next steps.")+'<section class="panel-card"><h2>About this dashboard</h2><p>This is a front-end-only prototype. Login details are visible in the public JavaScript source and do not secure the page.</p><p>No real customer records, messages, orders or payments are connected. Changes are stored in this browser only.</p><h2 class="section-title">Next integration stage</h2><p>Replace the demo login and local browser data with Supabase Auth, Row Level Security, database-backed products, inventory, orders and audited stock changes.</p><button class="outline-button" id="reset-from-support">Reset demo data</button></section>';
    $("#reset-from-support").addEventListener("click",resetDemo);
  };
  const goTo = (next) => {
    page=next;setNav();
    const renderers={dashboard:renderDashboard,orders:renderOrders,products:renderProducts,customers:renderCustomers,finance:renderFinance,messages:renderMessages,calendar:renderCalendar,reports:renderReports,history:renderHistory,support:renderSupport};
    (renderers[page]||renderDashboard)();
    closeSidebar();
  };
  const openOrder = (id) => {
    const o=data.orders.find((item)=>item.id===id);if(!o)return;
    currentOrderId=id;
    $("#modal-root").innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">Manage order #'+escapeHtml(o.id)+'</h2><button data-close-modal aria-label="Close">×</button></div><p><strong>'+escapeHtml(o.customer)+'</strong> · '+escapeHtml(o.phone)+'</p><p>'+escapeHtml(o.product)+' · '+money(o.amount)+'</p><div class="modal-grid"><label class="wide">Order status<select id="modal-status">'+["Need Pay","Need Ship","Shipped","Delivered","Cancelled"].map((s)=>'<option '+(s===o.status?"selected":"")+'>'+s+'</option>').join("")+'</select></label><label class="wide">Payment method<input value="'+escapeHtml(o.payment)+'" disabled></label></div><div class="modal-actions"><button class="outline-button" data-close-modal>Cancel</button><button class="green-button" id="save-order">Save changes</button></div></div>';
    $$("[data-close-modal]").forEach((b)=>b.addEventListener("click",closeModal));
    $("#save-order").addEventListener("click",()=>{
      const found=data.orders.find((item)=>item.id===currentOrderId);found.status=$("#modal-status").value;
      data.activity.unshift("Order "+found.id+" updated to "+found.status);
      saveData();closeModal();renderCurrent();showToast("Demo order updated.");
    });
    $("#modal-status").focus();
  };
  const openProduct = (id) => {
    const p=id?data.products.find((item)=>item.id===id):null;
    $("#modal-root").innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">'+(p?"Edit product":"Add demo product")+'</h2><button data-close-modal aria-label="Close">×</button></div><form id="product-modal-form"><div class="modal-grid"><label class="wide">Product name<input name="name" required maxlength="100" value="'+escapeHtml(p?p.name:"")+'"></label><label>Category<select name="category">'+["T-shirts","Polo T-shirts","Cubon Shirts","Punjabi","Shirts"].map((c)=>'<option '+(p&&p.category===c?"selected":"")+'>'+c+'</option>').join("")+'</select></label><label>Price (BDT)<input name="price" type="number" min="1" value="'+(p?p.price:"")+'" required></label><label>Stock<input name="stock" type="number" min="0" value="'+(p?p.stock:0)+'" required></label><label>SKU<input name="sku" maxlength="50" value="'+escapeHtml(p?p.sku:"")+'" required></label></div><div class="modal-actions"><button type="button" class="outline-button" data-close-modal>Cancel</button><button class="green-button" type="submit">Save demo product</button></div></form></div>';
    $$("[data-close-modal]").forEach((b)=>b.addEventListener("click",closeModal));
    $("#product-modal-form").addEventListener("submit",(event)=>{
      event.preventDefault();const fd=new FormData(event.currentTarget);
      const values={name:String(fd.get("name")).trim(),category:fd.get("category"),price:Number(fd.get("price")),stock:Number(fd.get("stock")),sku:String(fd.get("sku")).trim(),status:"Active",icon:"◇"};
      if(p)Object.assign(p,values);else data.products.unshift(Object.assign({id:"P-"+String(Date.now()).slice(-5)},values));
      data.activity.unshift((p?"Updated ":"Added ")+values.name+" in demo catalogue");
      saveData();closeModal();renderCurrent();showToast("Demo product saved locally.");
    });
    $("#product-modal-form [name=name]").focus();
  };
  const closeModal = () => {$("#modal-root").innerHTML="";currentOrderId=null;};
  const resetDemo = () => {
    if(!window.confirm("Reset all local demo orders, products and activity to the original sample data?"))return;
    data=structuredClone(seed);saveData();renderCurrent();showToast("Demo data has been reset.");
  };
  const renderCurrent = () => goTo(page);
  const renderNotifications = () => {
    const notices=[
      {type:"orders",when:"TODAY",icon:"✓",title:"Order #VLS-26031 has been marked shipped.",by:"VELUSH Admin · Orders",time:"A few minutes ago",kind:""},
      {type:"orders",when:"TODAY",icon:"✓",title:"New Cash on Delivery order #VLS-26030.",by:"Demo customer · Orders",time:"1 hour ago",kind:""},
      {type:"messages",when:"TODAY",icon:"✉",title:"Riya S. sent a product enquiry.",by:"Demo message · Messages",time:"2 hours ago",kind:"message"},
      {type:"messages",when:"YESTERDAY",icon:"✉",title:"Arif M. asked about delivery coverage.",by:"Demo message · Messages",time:"Yesterday",kind:"message"},
      {type:"orders",when:"YESTERDAY",icon:"✓",title:"Order #VLS-26028 was marked delivered.",by:"VELUSH Admin · Orders",time:"Yesterday",kind:""},
      {type:"other",when:"YESTERDAY",icon:"✦",title:"Admin dashboard demo data refreshed.",by:"System · Notification",time:"Yesterday",kind:"info"}
    ];
    let list=notices;if(notificationFilter!=="all")list=notices.filter((n)=>n.type===notificationFilter);
    let last="";
    $("#notification-list").innerHTML=list.map((n)=>{const date=n.when!==last?'<p class="notice-date">'+n.when+'</p>':"";last=n.when;return date+'<div class="notice-item"><span class="notice-icon '+n.kind+'">'+n.icon+'</span><div class="notice-copy"><strong>'+escapeHtml(n.title)+'</strong><small>'+escapeHtml(n.time)+' · '+escapeHtml(n.by)+'</small></div></div>';}).join("")||'<div class="empty-note">No notifications in this category.</div>';
    $$("[data-notification-filter]").forEach((b)=>{const active=b.dataset.notificationFilter===notificationFilter;b.classList.toggle("active",active);b.setAttribute("aria-selected",String(active));});
  };
  const exportCsv = () => {
    const rows=[["Order ID","Customer","Phone","Product","Date","Payment","Amount","Status"],...data.orders.map((o)=>[o.id,o.customer,o.phone,o.product,o.date,o.payment,o.amount,o.status])];
    const csv=rows.map((r)=>r.map((v)=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="velush-demo-orders.csv";a.click();URL.revokeObjectURL(url);
    showToast("Demo orders CSV exported.");
  };
  const closeSidebar = () => {$("#admin-app").classList.remove("sidebar-open");$("#mobile-menu").setAttribute("aria-expanded","false");$("#mobile-menu").setAttribute("aria-label","Open navigation");$("#mobile-scrim").hidden=true;};
  $("#login-form").addEventListener("submit",(event)=>{
    event.preventDefault();const fd=new FormData(event.currentTarget);
    if(String(fd.get("username")).trim()!==DEMO_USERNAME||String(fd.get("password"))!==DEMO_PASSWORD){$("#login-message").textContent="Incorrect demo username or password.";return;}
    try{sessionStorage.setItem(SESSION_KEY,"active");}catch(error){}
    showApp();
  });
  $$("[data-page]").forEach((b)=>b.addEventListener("click",()=>goTo(b.dataset.page)));
  $("#sign-out").addEventListener("click",showLogin);
  $("#mobile-menu").addEventListener("click",()=>{
    const open=!$("#admin-app").classList.contains("sidebar-open");
    $("#admin-app").classList.toggle("sidebar-open",open);$("#mobile-menu").setAttribute("aria-expanded",String(open));$("#mobile-menu").setAttribute("aria-label",open?"Close navigation":"Open navigation");$("#mobile-scrim").hidden=!open;
  });
  $("#mobile-scrim").addEventListener("click",closeSidebar);
  document.addEventListener("keydown",(event)=>{if(event.key==="Escape"){closeSidebar();closeModal();}});
  $("#notification-toggle").addEventListener("click",()=>{
    if(window.matchMedia("(max-width: 700px)").matches){
      const open=!$("#admin-app").classList.contains("notifications-open");
      $("#admin-app").classList.toggle("notifications-open",open);
      $("#notification-toggle").setAttribute("aria-expanded",String(open));
    }else{
      const open=$("#admin-app").classList.contains("notice-panel-hidden");
      $("#admin-app").classList.toggle("notice-panel-hidden",!open);
      $("#notification-toggle").setAttribute("aria-expanded",String(open));
    }
  });
  $("#close-notifications").addEventListener("click",()=>{
    if(window.matchMedia("(max-width: 700px)").matches)$("#admin-app").classList.remove("notifications-open");
    else $("#admin-app").classList.add("notice-panel-hidden");
    $("#notification-toggle").setAttribute("aria-expanded","false");
  });
  $$("[data-notification-filter]").forEach((b)=>b.addEventListener("click",()=>{notificationFilter=b.dataset.notificationFilter;renderNotifications();}));
  $("#profile-button").addEventListener("click",()=>showToast("Signed in as the local demo administrator."));
  $("#global-search").addEventListener("keydown",(event)=>{
    if(event.key!=="Enter")return;const q=event.currentTarget.value.trim();if(!q)return;
    orderSearch=q;orderFilter="all";goTo("orders");$("#order-search").focus();
  });
  $("#view-root").addEventListener("click",(event)=>{
    if(event.target.matches("[data-go]"))goTo(event.target.dataset.go);
  });
  openAppIfSession();
})();