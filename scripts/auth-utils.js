// ================= FIREBASE CONFIG =================
const firebaseConfig = {
    apiKey: "AIzaSyCe31Fqj0dj5QwC2Xl9ZvW4GY1Tknt_BxI",
    authDomain: "shopfrontend-5ae88.firebaseapp.com",
    projectId: "shopfrontend-5ae88",
    storageBucket: "shopfrontend-5ae88.firebasestorage.app",
    messagingSenderId: "190355107460",
    appId: "1:190355107460:web:cd99131127c177517b1cd1"
};

// Initialize Firebase if not already initialized
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();

// ================= AUTH STATE MANAGEMENT =================
let currentUser = null;

// Check authentication state and update UI
auth.onAuthStateChanged(user => {
    currentUser = user;
    
    // Update UI elements based on auth state
    updateAuthUI(user);
    
    // Store user info in localStorage
    if (user) {
        localStorage.setItem('user', JSON.stringify({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName
        }));
    } else {
        localStorage.removeItem('user');
    }
});

// Update UI based on authentication state
function updateAuthUI(user) {
    const loginLink = document.getElementById('loginLink');
    const logoutBtn = document.getElementById('logoutBtn');
    const userInfo = document.getElementById('userInfo');
    
    if (user) {
        // User is logged in
        if (loginLink) {
            loginLink.style.display = 'none';
        }
        if (logoutBtn) {
            logoutBtn.style.display = 'block';
            const displayName = user.displayName || user.email.split('@')[0];
            logoutBtn.textContent = `Logout (${displayName})`;
        }
        if (userInfo) {
            userInfo.textContent = `Welcome, ${user.displayName || user.email}!`;
            userInfo.style.display = 'block';
        }
    } else {
        // User is not logged in
        if (loginLink) {
            loginLink.style.display = 'block';
        }
        if (logoutBtn) {
            logoutBtn.style.display = 'none';
        }
        if (userInfo) {
            userInfo.style.display = 'none';
        }
    }
}

// Check if user is authenticated (for protected pages)
function requireAuth() {
    return new Promise((resolve, reject) => {
        // Check current user first
        const user = auth.currentUser;
        if (user) {
            resolve(user);
            return;
        }
        
        // Wait for auth state to be determined
        const unsubscribe = auth.onAuthStateChanged(user => {
            unsubscribe(); // Unsubscribe after first check
            if (user) {
                resolve(user);
            } else {
                // Redirect to login page
                alert("Please login to access this page.");
                window.location.href = "login-signup.html";
                reject(new Error('User not authenticated'));
            }
        });
    });
}

// Logout function
function logout() {
    return auth.signOut()
        .then(() => {
            // Clear any cached data if needed
            // localStorage.removeItem('cart'); // Uncomment if you want to clear cart on logout
            window.location.href = "login-signup.html";
        })
        .catch(error => {
            console.error('Logout error:', error);
            alert("Error logging out: " + error.message);
        });
}

// Get current user
function getCurrentUser() {
    return currentUser || auth.currentUser;
}

