const API_URL = "http://localhost:5000";

// =================================
// RIDENOW REGISTRATION
// =================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const mobile = document.getElementById("registerMobile").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.style.color = "red";
            message.textContent = "Passwords do not match!";
            return;
        }

        message.style.color = "#1565c0";
        message.textContent = "Registering your account...";

        try {

            const response = await fetch(`${API_URL}/api/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    mobile,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            message.style.color = "green";
            message.textContent = data.message + " You can now log in.";

            registerForm.reset();

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

            console.error("Registration Error:", error);

        }

    });

}


// =================================
// RIDENOW LOGIN
// =================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("loginMessage");

        message.style.color = "#1565c0";
        message.textContent = "Checking login details...";

        try {

            const response = await fetch(`${API_URL}/api/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            message.style.color = "green";
            message.textContent = data.message + " Welcome, " + data.user.name + "!";

            // Store basic logged-in user information
            localStorage.setItem("rideNowUser", JSON.stringify(data.user));

            loginForm.reset();

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

            console.error("Login Error:", error);

        }

    });

}

console.log("RideNow Authentication Loaded!");
function logoutUser() {

    localStorage.removeItem("rideNowUser");

    alert("You have logged out successfully!");

    window.location.href = "login.html";
}