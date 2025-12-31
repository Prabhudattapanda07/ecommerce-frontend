
// ================= FIREBASE CONFIG =================
const firebaseConfig = {
    apiKey: "AIzaSyCe31Fqj0dj5QwC2Xl9ZvW4GY1Tknt_BxI",
    authDomain: "shopfrontend-5ae88.firebaseapp.com",
    projectId: "shopfrontend-5ae88",
    storageBucket: "shopfrontend-5ae88.firebasestorage.app",
    messagingSenderId: "190355107460",
    appId: "1:190355107460:web:cd99131127c177517b1cd1"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// ================= ELEMENTS =================
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");
const logoutBtn = document.getElementById("logoutBtn");

// ================= FORM TOGGLE =================
if (showSignup && showLogin) {
    showSignup.addEventListener("click", () => {
        loginForm.classList.remove("active");
        signupForm.classList.add("active");
        clearFormErrors();
    });
    showLogin.addEventListener("click", () => {
        signupForm.classList.remove("active");
        loginForm.classList.add("active");
        clearFormErrors();
    });
}

// ================= PASSWORD TOGGLE =================
document.querySelectorAll(".toggle-password").forEach(toggle => {
    toggle.addEventListener("click", () => {
        const input = toggle.previousElementSibling;
        input.type = input.type === "password" ? "text" : "password";
        toggle.textContent = input.type === "password" ? "👁️" : "🙈";
    });
});

// ================= UTILITY =================
function clearFormErrors() {
    document.querySelectorAll(".error").forEach(el => el.textContent = "");
}

function setError(input, message) {
    const errorElem = input.parentElement.querySelector(".error");
    if (errorElem) errorElem.textContent = message;
}

// User-friendly error messages
function getErrorMessage(error) {
    const errorCode = error.code;
    const errorMessages = {
        'auth/email-already-in-use': 'This email is already registered. Please use a different email or try logging in.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/operation-not-allowed': 'Email/password accounts are not enabled. Please contact support.',
        'auth/weak-password': 'Password is too weak. Please use at least 8 characters with a mix of letters and numbers.',
        'auth/user-disabled': 'This account has been disabled. Please contact support.',
        'auth/user-not-found': 'No account found with this email. Please sign up first.',
        'auth/wrong-password': 'Incorrect password. Please try again or reset your password.',
        'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
        'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
        'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
        'auth/internal-error': 'An internal error occurred. Please try again later.'
    };
    
    return errorMessages[errorCode] || error.message || 'An error occurred. Please try again.';
}

// ================= SIGNUP =================
if (signupForm) {
    signupForm.addEventListener("submit", e => {
        e.preventDefault();
        clearFormErrors();

        const name = document.getElementById("signupName");
        const email = document.getElementById("signupEmail");
        const password = document.getElementById("signupPassword");
        const confirm = document.getElementById("signupConfirm");

        let valid = true;

        if (!name.value.trim()) {
            setError(name, "Name is required");
            valid = false;
        }

        // Better email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value.trim())) {
            setError(email, "Enter a valid email address");
            valid = false;
        }

        if (password.value.length < 8) {
            setError(password, "Password must be at least 8 characters");
            valid = false;
        }

        if (password.value !== confirm.value) {
            setError(confirm, "Passwords do not match");
            valid = false;
        }

        if (!valid) return;

        // Show loading state
        const submitBtn = signupForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "Creating account...";

        // Firebase Signup
        auth.createUserWithEmailAndPassword(email.value.trim(), password.value)
            .then(userCredential => {
                // Update user profile with display name
                return userCredential.user.updateProfile({
                    displayName: name.value.trim()
                }).then(() => {
                    return userCredential;
                });
            })
            .then(() => {
                // Success message
                alert(`Signup successful! Welcome ${name.value.trim()}!`);
                // Redirect to homepage
                window.location.href = "index.html";
            })
            .catch(error => {
                // Reset button state
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
                
                // Display user-friendly error message
                const errorMessage = getErrorMessage(error);
                setError(email, errorMessage);
                console.error('Signup error:', error);
            });
    });
}

// ================= LOGIN =================
if (loginForm) {
    loginForm.addEventListener("submit", e => {
        e.preventDefault();
        clearFormErrors();

        const email = document.getElementById("loginEmail");
        const password = document.getElementById("loginPassword");

        let valid = true;

        // Better email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
            setError(email, "Email is required");
            valid = false;
        } else if (!emailRegex.test(email.value.trim())) {
            setError(email, "Enter a valid email address");
            valid = false;
        }

        if (!password.value) {
            setError(password, "Password is required");
            valid = false;
        }

        if (!valid) return;

        // Show loading state
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "Logging in...";

        // Firebase Login
        auth.signInWithEmailAndPassword(email.value.trim(), password.value)
            .then(userCredential => {
                // Success message
                const displayName = userCredential.user.displayName || userCredential.user.email;
                alert(`Login successful! Welcome back, ${displayName}!`);
                // Redirect to homepage
                window.location.href = "index.html";
            })
            .catch(error => {
                // Reset button state
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
                
                // Display user-friendly error message
                const errorMessage = getErrorMessage(error);
                setError(email, errorMessage);
                console.error('Login error:', error);
            });
    });
}

// ================= LOGOUT =================
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        logoutBtn.disabled = true;
        logoutBtn.textContent = "Logging out...";
        
        auth.signOut()
            .then(() => {
                alert("Logged out successfully!");
                // Clear any cached data if needed
                // localStorage.removeItem('cart'); // Uncomment if you want to clear cart on logout
                window.location.href = "login-signup.html";
            })
            .catch(error => {
                logoutBtn.disabled = false;
                logoutBtn.textContent = "Logout";
                alert("Error logging out: " + getErrorMessage(error));
                console.error('Logout error:', error);
            });
    });
}

// ================= AUTH STATE MANAGEMENT =================
auth.onAuthStateChanged(user => {
    // Update logout button visibility on login-signup page
    if (logoutBtn) {
        logoutBtn.style.display = user ? "block" : "none";
        if (user) {
            logoutBtn.textContent = `Logout (${user.displayName || user.email})`;
        }
    }
    
    // If user is on login page and already logged in, redirect to home
    if (user && window.location.pathname.includes('login-signup.html')) {
        window.location.href = "index.html";
    }
    
    // Store auth state in localStorage for other pages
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
