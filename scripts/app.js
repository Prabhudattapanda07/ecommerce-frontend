/* ================= MOBILE NAV ================= */
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });
}

/* ================= CART COUNT ================= */
// Safe cart initialization
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Ensure all quantities are numbers
cart = cart.map(item => ({
    ...item,
    quantity: Number(item.quantity) || 1
}));

const cartCount = document.querySelector(".cart-count");

// Update cart count function
function updateCartCount() {
    if (!cartCount) return;
    const totalItems = cart.reduce((sum, item) => {
        const qty = Number(item.quantity);
        return sum + (isNaN(qty) ? 0 : qty);
    }, 0);
    cartCount.textContent = totalItems;
}

// Initialize cart count on page load
document.addEventListener("DOMContentLoaded", updateCartCount);

/* ================= PRODUCT API ================= */
const productGrid = document.getElementById("productGrid");
const loadingMsg = document.getElementById("loadingMsg");
const errorMsg = document.getElementById("errorMsg");

const API_URL = "https://fakestoreapi.com/products";
const CACHE_KEY = "cachedProducts";

/* Load Products */
async function loadProducts() {
    if (!productGrid) return;

    if (loadingMsg) loadingMsg.style.display = "block";
    if (errorMsg) errorMsg.textContent = "";

    try {
        // Check cache first
        const cachedData = localStorage.getItem(CACHE_KEY);

        if (cachedData) {
            const products = JSON.parse(cachedData);
            renderProducts(products);
            if (loadingMsg) loadingMsg.style.display = "none";
            return;
        }

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("API Error");
        }

        const products = await response.json();

        // Cache products
        localStorage.setItem(CACHE_KEY, JSON.stringify(products));

        renderProducts(products);
    } catch (error) {
        if (errorMsg) errorMsg.textContent = "Failed to load products. Please try again later.";
        console.error(error);
    } finally {
        if (loadingMsg) loadingMsg.style.display = "none";
    }
}

/* Render Products */
function renderProducts(products) {
    if (!productGrid) return;

    productGrid.innerHTML = "";

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <a href="product.html?id=${product.id}">
                <img src="${product.image}" alt="${product.title}" loading="lazy">
            </a>
            <h3>${product.title}</h3>
            <p>₹${Math.round(product.price * 83)}</p>
            <button class="add-btn">Add to Cart</button>
        `;

        // Add-to-cart button
        const addBtn = card.querySelector(".add-btn");
        addBtn.addEventListener("click", () => {
            // Check if user is authenticated
            const user = firebase && firebase.auth ? firebase.auth().currentUser : null;
            if (!user) {
                if (confirm("Please login to add items to cart. Would you like to go to the login page?")) {
                    window.location.href = "login-signup.html";
                }
                return;
            }
            
            const existingIndex = cart.findIndex(item => item.id === product.id);

            if (existingIndex >= 0) {
                cart[existingIndex].quantity = Number(cart[existingIndex].quantity) + 1;
            } else {
                cart.push({
                    id: product.id,
                    title: product.title,
                    price: Math.round(product.price * 83),
                    image: product.image,
                    size: "Default",
                    color: "Default",
                    quantity: 1
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            updateCartCount();
            showAddToCartFeedback(product.title);
        });

        productGrid.appendChild(card);
    });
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

/* Init */
loadProducts();
