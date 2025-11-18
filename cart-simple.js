const list = document.getElementById("cartList");
const totalText = document.getElementById("totalText");
const cart = JSON.parse(localStorage.getItem("cart") || "[]");

function renderCart() {
  list.innerHTML = "";
  let total = 0;

  cart.forEach(p => {
    total += p.price;
    const row = document.createElement("div");
    row.className = "cart-row";
    row.textContent = `${p.name} — Rp ${p.price}`;
    list.appendChild(row);
  });

  totalText.textContent = "Total: Rp " + total;
}

renderCart();

document.getElementById("checkoutBtn").onclick = () => {
  if (cart.length === 0) return alert("Kosong");
  window.location.href = cart[0].short_url || cart[0].permalink;
};
