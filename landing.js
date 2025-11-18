const API_URL = "YOUR_GUMROAD_ENDPOINT";
let page = 1;
let loading = false;
let products = [];
let filtered = [];
let categories = new Set();
let isRetrying = false;

async function fetchProducts() {
  if (loading) return;
  loading = true;
  document.getElementById("loader").style.display = "block";

  try {
    const res = await fetch(API_URL + "?page=" + page);
    if (res.status === 429) {
      handleRateLimit();
      return;
    }

    const data = await res.json();
    const items = data.products || data.data || [];

    items.forEach(p => detectCategory(p));
    renderCategoryOptions();

    products = [...products, ...items];
    filtered = products;
    renderProducts();

    page++;
  } catch (err) {
    handleRateLimit();
  }

  loading = false;
  document.getElementById("loader").style.display = "none";
}

function handleRateLimit() {
  if (!isRetrying) {
    isRetrying = true;
    document.getElementById("loader").textContent = "Kena limit, mencoba lagi 3 detik...";
    setTimeout(() => {
      isRetrying = false;
      fetchProducts();
    }, 3000);
  }
}

function detectCategory(p) {
  if (p.tags && Array.isArray(p.tags)) {
    p.tags.forEach(t => categories.add(t));
  }
  if (p.custom_fields) {
    Object.values(p.custom_fields).forEach(v => categories.add(v));
  }
}

function renderCategoryOptions() {
  const cat = document.getElementById("categoryFilter");
  cat.innerHTML = `<option value="all">Semua</option>`;
  [...categories].forEach(c => {
    cat.innerHTML += `<option value="${c}">${c}</option>`;
  });
}

const categoryFilter = document.getElementById("categoryFilter");
categoryFilter.onchange = () => {
  const val = categoryFilter.value;

  if (val === "all") filtered = products;
  else filtered = products.filter(p =>
    (p.tags && p.tags.includes(val)) ||
    (p.custom_fields && Object.values(p.custom_fields).includes(val))
  );

  renderProducts();
};

function renderProducts() {
  const list = document.getElementById("productList");
  list.innerHTML = "";

  filtered.forEach((p) => {
    const div = document.createElement("div");
    div.className = "product-card";
    div.innerHTML = `
      <img src="${p.thumbnail_url || p.preview_url}" />
      <h3>${p.name}</h3>
      <p>${p.price / 1000}K</p>
    `;
    div.onclick = () => openDetail(p);
    list.appendChild(div);
  });
}

function openDetail(p) {
  document.getElementById("productModal").classList.remove("hidden");
  document.getElementById("modalImage").src = p.thumbnail_url;
  document.getElementById("modalTitle").textContent = p.name;
  document.getElementById("modalDesc").textContent = p.description;
  document.getElementById("modalPrice").textContent = `Rp ${p.price}`;
  document.getElementById("modalAddCart").onclick = () => addToCart(p);
}

document.getElementById("closeModal").onclick = () => {
  document.getElementById("productModal").classList.add("hidden");
};

function addToCart(p) {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  cart.push(p);
  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Ditambahkan ke keranjang");
}

const searchInput = document.getElementById("searchInput");
searchInput.oninput = () => {
  const q = searchInput.value.toLowerCase();
  filtered = products.filter(p => p.name.toLowerCase().includes(q));
  renderProducts();
};

window.onscroll = () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200) {
    fetchProducts();
  }
};

fetchProducts();
