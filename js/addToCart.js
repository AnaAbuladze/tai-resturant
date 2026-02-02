const ul = document.querySelector(".kalata");
const CART_COUNT_KEY = "cartCount";
const totalPriceEl = document.querySelector(".total-price .total");

function createCartItem(item) {
  const li = document.createElement("li");
  li.style.cssText = "display:flex; gap:16px; align-items:center; margin-bottom:16px;";
  li.innerHTML = `
    <img src="${item.product.image}" width="80">
    <div class="detail-prod">
      <h3>${item.product.name}</h3>
      <h4>
        Quantity:
      <div class="quant">
  <button onclick="decrease(${item.product.id})" class="dec-inc">-</button>
  <span>${item.quantity}</span>
  <button onclick="increase(${item.product.id})" class="dec-inc">+</button>
</div>

<h4>Price: $${item.price}</h4>
<h4>Total: $${(item.price * item.quantity).toFixed(2)}</h4>
<button class="remove-btn" onclick="removeFromCart(${item.product.id})">Remove</button>

    </div>
  `;
  return li;
}

async function getAllBasket() {
  try {
    const res = await fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll");
    const data = await res.json();

    if (!ul) return;

    ul.innerHTML = "";

    if (data.length === 0) {
      ul.innerHTML = "<p>Your cart is empty.</p>";
      if (totalPriceEl) totalPriceEl.textContent = "Total price: $0.00";
      await updateCartCount();
      return;
    }

    const merged = {};
    data.forEach(item => {
      if (merged[item.product.id]) {
        merged[item.product.id].quantity += item.quantity;
      } else {
        merged[item.product.id] = { ...item };
      }
    });

    let totalPrice = 0;

    Object.values(merged).forEach(item => {
      ul.appendChild(createCartItem(item));
      totalPrice += item.price * item.quantity;
    });

    if (totalPriceEl) {
      totalPriceEl.textContent = `Total price: $${totalPrice.toFixed(2)}`;
    }

    await updateCartCount();

  } catch (err) {
    console.error("Basket error:", err);
  }
}

async function addToCart(productId, price) {
  try {
    const res = await fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll");
    const basket = await res.json();

    const existingItem = basket.find(item => item.product.id === productId);
    const quantity = existingItem ? existingItem.quantity + 1 : 1;

    if (existingItem) {
    
      await fetch("https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, price })
      });
    } else {
    
      await fetch("https://restaurant.stepprojects.ge/api/Baskets/AddToBasket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, price })
      });
    }

    await getAllBasket();

  } catch (err) {
    console.error("AddToCart error:", err);
  }
}

async function increase(productId) {
  try {
    const res = await fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll");
    const basket = await res.json();
    const item = basket.find(i => i.product.id === productId);
    if (!item) return;

    await updateBasket(item.quantity + 1, item.price, productId);
  } catch (err) {
    console.error(err);
  }
}

async function decrease(productId) {
  try {
    const res = await fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll");
    const basket = await res.json();
    const item = basket.find(i => i.product.id === productId);
    if (!item) return;

    if (item.quantity <= 1) {
      await removeFromCart(productId);
    } else {
      await updateBasket(item.quantity - 1, item.price, productId);
    }
  } catch (err) {
    console.error(err);
  }
}


async function updateBasket(quantity, price, productId) {
  try {
    await fetch("https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity, price, productId })
    });
    await getAllBasket();
  } catch (err) {
    console.error("UpdateBasket error:", err);
  }
}

async function removeFromCart(productId) {
  try {
    await fetch(`https://restaurant.stepprojects.ge/api/Baskets/DeleteProduct/${productId}`, {
      method: "DELETE",
      headers: { accept: "*/*" }
    });
    await getAllBasket();
  } catch (err) {
    console.error("RemoveFromCart error:", err);
  }
}

async function updateCartCount() {
  try {
    const res = await fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll");
    const basket = await res.json();

    const merged = {};
    basket.forEach(item => {
      if (merged[item.product.id]) {
        merged[item.product.id].quantity += item.quantity;
      } else {
        merged[item.product.id] = { ...item };
      }
    });

    const totalItems = Object.values(merged).reduce((sum, item) => sum + item.quantity, 0);
    localStorage.setItem(CART_COUNT_KEY, totalItems);

    const counters = document.querySelectorAll(".item-num");
    counters.forEach(el => el.textContent = totalItems);

  } catch (err) {
    console.error("Cart count error:", err);
  }
}

function loadCartCountFromStorage() {
  const saved = localStorage.getItem(CART_COUNT_KEY) || "0";
  const counters = document.querySelectorAll(".item-num");
  counters.forEach(el => el.textContent = saved);
}


window.addEventListener("DOMContentLoaded", () => {
  loadCartCountFromStorage();
  getAllBasket();
});

// ---------- EXPOSE FUNCTIONS GLOBALLY ----------
window.addToCart = addToCart;
window.increase = increase;
window.decrease = decrease;
window.removeFromCart = removeFromCart;
