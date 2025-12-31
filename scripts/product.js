const productDetail = document.getElementById("productDetail");
const loadingMsg = document.getElementById("loadingMsg");
const errorMsg = document.getElementById("errorMsg");
const cartCount = document.querySelector(".cart-count");

// Get product ID from URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// Load cart safely from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Ensure all cart items have numeric quantity
cart = cart.map(item => ({
    ...item,
    quantity: Number(item.quantity) || 1
}));

updateCartCount();

if (!productId) {
    if (errorMsg) errorMsg.textContent = "No product selected.";
    if (loadingMsg) loadingMsg.style.display = "none";
} else {
    loadProduct();
}

// Update cart count safely
function updateCartCount() {
    if (!cartCount) return;
    const totalItems = cart.reduce((sum, item) => {
        const qty = Number(item.quantity);
        return sum + (isNaN(qty) ? 0 : qty);
    }, 0);
    cartCount.textContent = totalItems;
}

// Load single product
async function loadProduct() {
    try {
        const response = await fetch(`https://fakestoreapi.com/products/${productId}`);
        if (!response.ok) throw new Error("Product not found");

        const product = await response.json();
        renderProduct(product);
    } catch (error) {
        if (errorMsg) errorMsg.textContent = "Failed to load product.";
        console.error(error);
    } finally {
        if (loadingMsg) loadingMsg.style.display = "none";
    }
}

// Render product details
function renderProduct(product) {
    productDetail.innerHTML = `
        <div class="product-detail-container">
            <img src="${product.image}" alt="${product.title}" loading="lazy">
            <div class="product-info">
                <h1>${product.title}</h1>
                <p class="price">₹${Math.round(product.price * 83)}</p>
                <p class="desc">${product.description}</p>

                <div class="variations">
                    <label for="size">Size:</label>
                    <select id="size">
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                    </select>

                    <label for="color">Color:</label>
                    <select id="color">
                        <option value="Red">Red</option>
                        <option value="Blue">Blue</option>
                        <option value="Green">Green</option>
                    </select>
                </div>

                <div class="quantity-selector">
                    <button id="decreaseQty">−</button>
                    <input type="text" id="quantity" value="1" readonly>
                    <button id="increaseQty">+</button>
                </div>

                <button id="addToCart">Add to Cart</button>
            </div>
        </div>
    `;

    // Wait for DOM to update before accessing elements
    setTimeout(() => {
        const sizeSelect = document.getElementById("size");
        const colorSelect = document.getElementById("color");
        const quantityInput = document.getElementById("quantity");
        const increaseBtn = document.getElementById("increaseQty");
        const decreaseBtn = document.getElementById("decreaseQty");
        const addToCartBtn = document.getElementById("addToCart");
        const priceElem = document.querySelector(".price");

        if (!sizeSelect || !colorSelect || !quantityInput || !increaseBtn || !decreaseBtn || !addToCartBtn || !priceElem) {
            console.error("Required elements not found");
            return;
        }

        let selectedSize = sizeSelect.value;
        let selectedColor = colorSelect.value;
        let quantity = 1;
        const maxQty = 10;

        // Update price function
        function updatePrice() {
            priceElem.textContent = `₹${Math.round(product.price * 83 * quantity)}`;
        }

        // Variation selection
        sizeSelect.addEventListener("change", (e) => selectedSize = e.target.value);
        colorSelect.addEventListener("change", (e) => selectedColor = e.target.value);

        // Quantity buttons
        increaseBtn.addEventListener("click", () => {
            if (quantity < maxQty) {
                quantity++;
                quantityInput.value = quantity;
                updatePrice();
            }
        });

        decreaseBtn.addEventListener("click", () => {
            if (quantity > 1) {
                quantity--;
                quantityInput.value = quantity;
                updatePrice();
            }
        });

        // Add to cart
        addToCartBtn.addEventListener("click", () => {
            // Check if user is authenticated
            const user = firebase && firebase.auth ? firebase.auth().currentUser : null;
            if (!user) {
                if (confirm("Please login to add items to cart. Would you like to go to the login page?")) {
                    window.location.href = "login-signup.html";
                }
                return;
            }
            
            quantity = Number(quantityInput.value) || 1;

            if (quantity < 1) quantity = 1;

            const existingIndex = cart.findIndex(item =>
                item.id === product.id &&
                item.size === selectedSize &&
                item.color === selectedColor
            );

            if (existingIndex >= 0) {
                cart[existingIndex].quantity = Number(cart[existingIndex].quantity) + quantity;
            } else {
                const priceInINR = Math.round(product.price * 83);

                cart.push({
                    ...product,
                    price: priceInINR, // store converted price
                    quantity: quantity, // correct variable
                    size: selectedSize,
                    color: selectedColor
                });
            }
            localStorage.setItem("cart", JSON.stringify(cart));
            updateCartCount();
            showAddToCartFeedback(product.title);
        });
    }, 0);
}


// Feedback animation
function showAddToCartFeedback(productName) {
    const feedback = document.createElement("div");
    feedback.className = "cart-feedback";
    feedback.textContent = `${productName} added to cart!`;
    document.body.appendChild(feedback);

    setTimeout(() => {
        feedback.classList.add("fade-out");
        setTimeout(() => feedback.remove(), 500);
    }, 1500);
}

// Initialize cart count on page load
document.addEventListener("DOMContentLoaded", updateCartCount);
