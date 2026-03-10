let cart = [];
let total = 0;

// Produkte laden
fetch("/api/products/")
  .then((r) => r.json())
  .then((products) => {
    let el = document.getElementById("products");

    products.forEach((p) => {
      let div = document.createElement("div");
      div.className = "product";

      div.innerHTML = `
        <div><img src="${p.image}" style="width:80px;height:80px;object-fit:contain"></div>
        <div>${p.name}</div>
        <div>${p.price.toFixed(2)}€</div>
      `;

      div.onclick = () => {
        add(p);
      };

      el.appendChild(div);
    });
  });

// Barcode-Fokus
window.onload = function () {
  focusBarcode();
};

document.addEventListener("click", function (e) {
  const overlay = document.getElementById("paymentOverlay");
  const barcode = document.getElementById("barcode");

  // Nur fokusieren, wenn Overlay nicht sichtbar
  if (!overlay || overlay.style.display === "none") {
    if (e.target !== barcode) {
      barcode.focus();
    }
  }
});
// Warenkorb-Funktionen
function add(p) {
  let item = cart.find((i) => i.id === p.id);

  if (item) item.qty += 1;
  else
    cart.push({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      qty: 1,
    });

  render();
}

function addOne(productId) {
  let item = cart.find((p) => p.id === productId);
  if (!item) return;
  item.qty += 1;
  render();
}

function removeItem(productId) {
  let item = cart.find((p) => p.id === productId);
  if (!item) return;
  item.qty -= 1;
  if (item.qty <= 0) cart = cart.filter((p) => p.id !== productId);
  render();
}

function deleteItem(productId) {
  cart = cart.filter((p) => p.id !== productId);
  render();
}

// Warenkorb rendern
function render() {
  let c = document.getElementById("cart");
  c.innerHTML = "";
  let total = 0;

  cart.forEach((i) => {
    let lineTotal = i.price * i.qty;
    total += lineTotal;

    let li = document.createElement("li");

    li.innerHTML = `
<div class="cart-item">
    <div class="cart-controls">
        <button onclick="removeItem(${i.id})">➖</button>
        <button onclick="addOne(${i.id})">➕</button>
    </div>
    <div class="cart-image">
        ${i.image ? `<img src="${i.image}">` : "🍎"}
    </div>
    <div class="cart-text">
        ${i.qty} x ${i.name}
    </div>
    <div class="cart-price">
        ${lineTotal.toFixed(2)} €
    </div>
    <div class="cart-controls">
         <button class="cart-delete" onclick="deleteItem(${i.id})">❌</button>
    </div>
</div>
        `;

    c.appendChild(li);
  });

  document.getElementById("total").innerText =
    "Summe: " + total.toFixed(2) + " €";
  window.currentTotal = total;
}

// Barcode-Fokus
function focusBarcode() {
  const input = document.getElementById("barcode");
  input.focus();
}

// -------------------------
// Zahlfenster Overlay
// -------------------------

let currentTotal = 0;

function pay(type) {
  if (cart.length === 0) {
    alert("Kein Produkt im Warenkorb");
    return;
  }

  currentTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  openPayment(type, currentTotal);
}

function openPayment(method, total) {
  const overlay = document.getElementById("paymentOverlay");
  overlay.style.display = "flex";

  const content = document.getElementById("paymentContent");
  content.innerHTML = `<p>Gesamt: ${total.toFixed(2)} €</p>`;

  if (method === "card") {
    content.innerHTML += `
      <p>💳 Bitte Karte halten...</p>
      <button onclick="finishCardPayment()" style="padding:10px 20px;font-size:1.2em;margin-top:10px;">💳 Karte gezahlt!</button>
    `;
    startNfcPayment();
    return;
  }

  // Barzahlung – Touchfreundlich
  content.innerHTML += `
    <input type="text" id="cashInput" value="" placeholder="Betrag eingeben" readonly style="font-size:2em;text-align:right;width:100%;margin-bottom:10px;">
    <div id="keypad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px;"></div>
    <p id="changeInfo" style="font-size:1.2em;margin-top:10px;">Noch fehlend: ${total.toFixed(2)} €</p>
    <button onclick="finishCashPayment()" style="font-size:1.5em;width:100%;padding:10px 0;">💵 Zahlen</button>
  `;

  const keypad = document.getElementById("keypad");
  const cashInput = document.getElementById("cashInput");
  const changeInfo = document.getElementById("changeInfo");

  const buttons = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", ".", "C"];

  buttons.forEach((b) => {
    const btn = document.createElement("button");
    btn.innerText = b;
    btn.style.fontSize = "1.5em";
    btn.style.padding = "15px";
    btn.style.borderRadius = "8px";
    btn.style.width = "100%";
    btn.style.height = "60px";

    btn.addEventListener("click", () => {
      if (b === "C") {
        cashInput.value = "";
      } else if (b === ".") {
        // Nur einen Punkt zulassen
        if (!cashInput.value.includes(".")) {
          cashInput.value += ".";
        }
      } else {
        cashInput.value += b;
      }
      updateChange();
    });

    keypad.appendChild(btn);
  });

  function updateChange() {
    const value = parseFloat(cashInput.value);
    if (isNaN(value) || value < 0) {
      changeInfo.innerText = `Noch fehlend: ${total.toFixed(2)} €`;
      return;
    }
    const change = value - total;
    if (change >= 0)
      changeInfo.innerText = `Retourgeld: ${change.toFixed(2)} €`;
    else changeInfo.innerText = `Noch fehlend: ${(-change).toFixed(2)} €`;
  }
}

function finishCashPayment() {
  const cashInput = parseFloat(document.getElementById("cashInput").value);
  if (isNaN(cashInput) || cashInput < currentTotal) {
    alert("Betrag zu klein!");
    return;
  }
  alert("🎉 Zahlung erfolgreich!");
  closePayment();
  completeSale();
}

function finishCashPayment() {
  const cashInput = parseFloat(document.getElementById("cashInput").value);
  if (isNaN(cashInput) || cashInput < currentTotal) {
    alert("Betrag zu klein!");
    return;
  }
  alert("🎉 Zahlung erfolgreich!");
  closePayment();
  completeSale();
}

function closePayment() {
  document.getElementById("paymentOverlay").style.display = "none";
  document.getElementById("paymentContent").innerHTML = "";
}

// NFC Zahlung simulieren
function startNfcPayment() {
  const content = document.getElementById("paymentContent");
  content.innerHTML += "<p>Warte auf NFC Zahlung...</p>";

  // Simuliert NFC-Lesen 3 Sekunden
  setTimeout(() => {
    alert("🎉 NFC Zahlung erfolgreich!");
    closePayment();
    completeSale();
  }, 3000);
}

// Barzahlung
function payCash() {
  const cashInput = parseFloat(document.getElementById("cashInput").value);
  if (isNaN(cashInput)) {
    alert("Bitte einen gültigen Betrag eingeben");
    return;
  }

  if (cashInput < currentTotal) {
    alert("Betrag zu klein!");
    return;
  }

  const change = cashInput - currentTotal;
  document.getElementById("changeInfo").innerText =
    `Retourgeld: ${change.toFixed(2)} €`;

  setTimeout(() => {
    alert("🎉 Zahlung erfolgreich!");
    closePayment();
    completeSale();
  }, 100);
}

// Zahlung abschließen
function completeSale() {
  fetch("/api/sales/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: cart,
    }),
  }).then(() => {
    cart = [];
    render();
  });
}

// Barcode scannen
document.getElementById("barcode").addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    let code = e.target.value;
    e.target.value = "";

    fetch("/api/products/")
      .then((r) => r.json())
      .then((products) => {
        let p = products.find((x) => x.barcode === code);

        if (p) {
          add(p);
        } else {
          alert("Produkt nicht gefunden");
        }
      });
  }
});
