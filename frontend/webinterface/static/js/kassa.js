
let cart = []
let total = 0

fetch('/api/products/')
  .then(r => r.json())
  .then(products => {

    let el = document.getElementById("products")

    products.forEach(p => {

      let div = document.createElement("div")
      div.className = "product"

      div.innerHTML = `
        <div><img src="${p.image}" style="width:80px;height:80px;object-fit:contain"></div>
        <div>${p.name}</div>
        <div>${p.price.toFixed(2)}€</div>
        `

      div.onclick = () => {
        add(p)
      }

      el.appendChild(div)

    })

  })
window.onload = function () {
  focusBarcode()
}
document.addEventListener("click", function (e) {

  const barcode = document.getElementById("barcode")

  // Wenn nicht direkt ins Barcodefeld geklickt wurde
  if (e.target !== barcode) {
    barcode.focus()
  }

})

function add(p) {

  let item = cart.find(i => i.id === p.id)

  if (item) {
    item.qty += 1
  } else {
    cart.push({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      qty: 1
    })
  }

  render()

}

function addOne(productId) {

  let item = cart.find(p => p.id === productId)
  if (!item) return

  item.qty += 1

  render()
}

function deleteItem(productId) {

  cart = cart.filter(p => p.id !== productId)
  render()
}

function removeItem(productId) {

  let item = cart.find(p => p.id === productId)

  if (!item) return

  item.qty -= 1

  if (item.qty <= 0) {
    cart = cart.filter(p => p.id !== productId)
  }

  render()
}

function render() {

  let c = document.getElementById("cart")
  c.innerHTML = ""

  let total = 0

  cart.forEach((i) => {

    let lineTotal = i.price * i.qty
    total += lineTotal

    let li = document.createElement("li")

    li.innerHTML = `
<div class="cart-item">

    <div class="cart-controls">
        <button onclick="removeItem(${i.id})">➖</button>
        <button onclick="addOne(${i.id})">➕</button>
    </div>

    <div class="cart-image">
        ${i.image
        ? `<img src="${i.image}">`
        : "🍎"
      }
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
        `

    c.appendChild(li)

  })

  document.getElementById("total").innerText = "Summe: " + total.toFixed(2) + " €"
  window.currentTotal = total

}

function removeItem(productId) {

  let item = cart.find(p => p.id === productId)
  if (!item) return

  item.qty -= 1

  if (item.qty <= 0) {
    // nur dieses Produkt entfernen
    cart = cart.filter(p => p.id !== productId)
  }

  render()
}

function focusBarcode() {
  const input = document.getElementById("barcode")
  input.focus()
}

function pay(type) {

  if (cart.length === 0) {
    alert("Kein Produkt im Warenkorb")
    return
  }

  fetch("/api/sales/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: cart,
      total: window.currentTotal,
      payment: type
    })
  })

    .then(() => {

      alert("🎉 Zahlung erfolgreich!")

      cart = []
      render()

    })

}

document.getElementById("barcode").addEventListener("keypress", function (e) {

  if (e.key === "Enter") {

    let code = e.target.value
    e.target.value = ""

    fetch("/api/products/")
      .then(r => r.json())
      .then(products => {

        let p = products.find(x => x.barcode === code)

        if (p) {
          add(p)
        } else {
          alert("Produkt nicht gefunden")
        }

      })

  }

})
