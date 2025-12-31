/* ================= MOBILE NAV ================= */
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });
}

/* ================= CART LOGIC ================= */
const cartCount = document.querySelector(".cart-count");
const cartItemsContainer = document.getElementById("cartItems");
const totalPriceElem = document.getElementById("totalPrice");
const checkoutBtn = document.getElementById("checkoutBtn");

// Load cart from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Ensure all quantities are numbers
cart = cart.map(item => ({
    ...item,
    quantity: Number(item.quantity) || 1
}));

updateCartCount();
renderCart();

function updateCartCount() {
    if (!cartCount) return;
    const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity), 0);
    cartCount.textContent = totalItems;
}

function calculateTotal() {
    if (!totalPriceElem) return;
    const total = cart.reduce((sum, item) => sum + item.price * Number(item.quantity), 0);
    totalPriceElem.textContent = total;
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
    }
}

/* Render cart items */
function renderCart() {
    if (!cartItemsContainer) return;
    cartItemsContainer.innerHTML = "";
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
        calculateTotal();
        return;
    }

    cart.forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="cart-item-img">
            <div class="cart-item-info">
                <h3>${item.title}</h3>
                <p>Price: ₹${item.price}</p>
                <p>Size: ${item.size} | Color: ${item.color}</p>
                <div class="quantity-controls">
                    <button class="decreaseQty">−</button>
                    <input type="text" value="${item.quantity}" readonly>
                    <button class="increaseQty">+</button>
                </div>
                <button class="removeItem">Remove</button>
            </div>
        `;
        cartItemsContainer.appendChild(div);

        const decreaseBtn = div.querySelector(".decreaseQty");
        const increaseBtn = div.querySelector(".increaseQty");
        const qtyInput = div.querySelector("input");
        const removeBtn = div.querySelector(".removeItem");

        decreaseBtn.addEventListener("click", () => {
            if (item.quantity > 1) {
                item.quantity--;
                qtyInput.value = item.quantity;
                saveCart();
            }
        });

        increaseBtn.addEventListener("click", () => {
            item.quantity++;
            qtyInput.value = item.quantity;
            saveCart();
        });

        removeBtn.addEventListener("click", () => {
            cart.splice(index, 1);
            renderCart();
            saveCart();
        });
    });

    calculateTotal();
}

/* Save cart to localStorage and update count/total */
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    calculateTotal();
}

/* Checkout button */
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) return;
        alert("Proceeding to checkout...");
        // Redirect or open checkout page
        // window.location.href = "checkout.html";
    });
}
