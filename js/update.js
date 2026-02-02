const CART_COUNT_KEY = "cartCount";

async function updateCartCount() {
  try {
    const res = await fetch(
      "https://restaurant.stepprojects.ge/api/Baskets/GetAll"
    );
    const data = await res.json();

    const totalItems = data.reduce((sum, item) => sum + item.quantity, 0);
    localStorage.setItem(CART_COUNT_KEY, totalItems);
    const itemNum = document.querySelector(".item-num");
    if (itemNum) {
      itemNum.textContent = totalItems;
    }

    const itemNumMobile = document.querySelector(".item-num-mobile");
    if (itemNumMobile) {
      itemNumMobile.textContent = totalItems;
    }

  } catch (err) {
    console.error("Cart count error:", err);
  }
}

function loadCartCountFromStorage() {
  const saved = localStorage.getItem(CART_COUNT_KEY);

  const itemNum = document.querySelector(".item-num");
  if (itemNum) itemNum.textContent = saved ? saved : "0";

  const itemNumMobile = document.querySelector(".item-num-mobile");
  if (itemNumMobile) itemNumMobile.textContent = saved ? saved : "0";
}

window.addEventListener("DOMContentLoaded", () => {
  loadCartCountFromStorage();
  updateCartCount();
});
