const grid = document.getElementById("cartGrid");
let cart2 = JSON.parse(localStorage.getItem("cart") || "[]");

function renderMulti() {
  grid.innerHTML = "";
  let total = 0;

  cart2.forEach((p, i) => {
    total += p.price;

    const card = document.createElement("div");
    card.className = "cart-card";
    card.innerHTML = `
      <img src="${p.thumbnail_url}" />
      <h3>${p.name}</h3>
      <p>Rp ${p.price}</p>
      <button data-i="${i}" class="removeBtn">Hapus</button>
    `;

    grid.appendChild(card);
  });

  document.getElementById("totalMulti").textContent = "Total: Rp " + total;

  document.querySelectorAll(".removeBtn").forEach(btn => {
    btn.onclick = () => {
      const i = btn.dataset.i;
      cart2.splice(i, 1);
      localStorage.setItem("cart", JSON.stringify(cart2));
      renderMulti();
    };
  });
}

renderMulti();

document.getElementById("checkoutMulti").onclick = () => {
  if (cart2.length === 0) return alert("Kosong");
  window.location.href = cart2[0].short_url || cart2[0].permalink;
};
