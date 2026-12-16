// ==========================================
// RIDENOW - COMPLETE JAVASCRIPT
// ==========================================


// 1. GLOBAL VARIABLES

let selectedSeats = [];
let currentFare = 0;
let currentBusName = "";
let currentPassengers = 1;

let journeySource = "";
let journeyDestination = "";
let journeyDate = "";

let customerName = "";
let customerMobile = "";
let customerEmail = "";

let bookedSeats = [3, 7, 12, 16];


// 2. COMMON FUNCTIONS

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 3. SAVE BOOKING IN BROWSER HISTORY

function saveBooking(booking) {

    try {

        let bookings = JSON.parse(
            localStorage.getItem("rideNowBookings") || "[]"
        );

        if (!Array.isArray(bookings)) {
            bookings = [];
        }

        bookings.unshift(booking);

        localStorage.setItem(
            "rideNowBookings",
            JSON.stringify(bookings)
        );

        return true;

    } catch (error) {

        console.error("Booking storage error:", error);
        return false;
    }
}


// 4. CAB BOOKING

const rideForm = document.getElementById("rideForm");

if (rideForm) {

    const dateInput = document.getElementById("date");

    dateInput.min = getTodayDate();

    rideForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("customerName").value.trim();
        const mobile = document.getElementById("customerMobile").value.trim();
        const email = document.getElementById("customerEmail").value.trim();

        const pickup = document.getElementById("pickup").value.trim();
        const drop = document.getElementById("drop").value.trim();

        const date = dateInput.value;
        const time = document.getElementById("time").value;
        const rideType = document.getElementById("rideType").value;

        const result = document.getElementById("bookingResult");

        if (pickup.toLowerCase() === drop.toLowerCase()) {

            result.textContent =
                "Pickup and drop locations cannot be the same.";

            return;
        }

        const bookingId = "CAB" + Date.now();

        saveBooking({

            id: bookingId,
            type: "Cab",
            customerName: name,
            source: pickup,
            destination: drop,
            date: date,
            details: rideType + " at " + time,
            fare: null,
            status: "Confirmed (Demo)"

        });

        result.innerHTML = `

            <div class="ticket-card">

                <h2>RideNow</h2>
                <h3>YOUR CAB BOOKING</h3>

                <h3>Booking ID: ${bookingId}</h3>

                <p>Status: Confirmed (Demo)</p>

                <h3>Customer Details</h3>

                <p>Name: ${escapeHTML(name)}</p>
                <p>Mobile: ${escapeHTML(mobile)}</p>
                <p>Email: ${escapeHTML(email)}</p>

                <h3>Journey Details</h3>

                <p>Pickup: ${escapeHTML(pickup)}</p>
                <p>Destination: ${escapeHTML(drop)}</p>
                <p>Date: ${escapeHTML(date)}</p>
                <p>Time: ${escapeHTML(time)}</p>
                <p>Ride Type: ${escapeHTML(rideType)}</p>

                <p>Thank you for choosing RideNow!</p>

            </div>

            <button onclick="window.print()" class="print-ticket-btn">
                Print Booking
            </button>
        `;
    });
}


// 5. BUS SEARCH - CONNECTED TO BACKEND

const busSearchForm = document.getElementById("busSearchForm");

if (busSearchForm) {

    const dateInput = document.getElementById("travelDate");

    dateInput.min = getTodayDate();

    busSearchForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        customerName =
            document.getElementById("customerName").value.trim();

        customerMobile =
            document.getElementById("customerMobile").value.trim();

        customerEmail =
            document.getElementById("customerEmail").value.trim();

        const source = document.getElementById("source").value;

        const destination =
            document.getElementById("destination").value;

        const travelDate = dateInput.value;

        const passengers = Number(
            document.getElementById("passengers").value
        );

        const busResults = document.getElementById("busResults");

        if (source.toLowerCase() === destination.toLowerCase()) {

            busResults.textContent =
                "Starting location and destination cannot be the same.";

            return;
        }

        journeySource = source;
        journeyDestination = destination;
        journeyDate = travelDate;
        currentPassengers = passengers;

        selectedSeats = [];
        currentFare = 0;
        currentBusName = "";

        busResults.innerHTML = "<p>Searching buses...</p>";

        try {

            const url =
                `http://localhost:5000/api/buses/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to search buses.");
            }

            const buses = await response.json();

            displayBusResults(buses);

        } catch (error) {

            console.error("Bus search error:", error);

            busResults.innerHTML = `
                <p>Unable to connect to RideNow server.</p>
                <p>Please make sure your backend server is running.</p>
            `;
        }

    });
}


// 6. DISPLAY BACKEND BUS RESULTS

function displayBusResults(buses) {

    const busResults = document.getElementById("busResults");

    if (buses.length === 0) {

        busResults.innerHTML = `
            <h3>No Buses Available</h3>
            <p>Sorry! No buses found for this route.</p>
        `;

        return;
    }

    let html = `

        <h3>Available Buses</h3>

        <p>
            Route:
            ${escapeHTML(journeySource)}
            → ${escapeHTML(journeyDestination)}
        </p>

        <p>Travel Date: ${escapeHTML(journeyDate)}</p>

        <p>Passengers: ${currentPassengers}</p>

    `;

    buses.forEach(bus => {

        html += `

            <div class="bus-card">

                <div>

                    <h3>${escapeHTML(bus.name)}</h3>

                    <p>Bus Type: ${escapeHTML(bus.type)}</p>

                    <p>Fare: ₹${Number(bus.price)}</p>

                </div>

                <button
                    type="button"
                    onclick="selectDemoBus('${escapeHTML(bus.name)}', ${Number(bus.price)})">

                    Select Bus

                </button>

            </div>

        `;
    });

    busResults.innerHTML = html;
}


// 7. SELECT BUS

async function selectDemoBus(busName, fare) {

    currentBusName = busName;

    currentFare = fare;

    selectedSeats = [];

    const busResults = document.getElementById("busResults");

    busResults.innerHTML = "<p>Checking seat availability...</p>";

    try {

        const response = await fetch(
            `http://localhost:5000/api/bookings/booked-seats?busName=${encodeURIComponent(busName)}&travelDate=${encodeURIComponent(journeyDate)}`
        );

        if (!response.ok) {
            throw new Error("Unable to check seat availability.");
        }

        bookedSeats = await response.json();

        displaySeats();

    } catch (error) {

        console.error(error);

        busResults.innerHTML =
            "<p>Unable to load seats. Please try again.</p>";

    }
}


// 8. DISPLAY SEATS

function displaySeats() {

    const busResults = document.getElementById("busResults");

    let seatHTML = "";

    for (let i = 1; i <= 20; i++) {

        let seatClass = "seat";
        let disabled = "";

        if (bookedSeats.includes(i)) {

            seatClass += " booked";
            disabled = "disabled";

        } else if (selectedSeats.includes(i)) {

            seatClass += " selected";
        }

        seatHTML += `

            <button

                type="button"

                class="${seatClass}"

                ${disabled}

                onclick="toggleSeat(${i})">

                ${i}

            </button>

        `;
    }

    const totalPrice = selectedSeats.length * currentFare;

    busResults.innerHTML = `

        <div class="seat-selection">

            <h3>${escapeHTML(currentBusName)}</h3>

            <p>Select Your Seats</p>

            <p>Number of Passengers: ${currentPassengers}</p>

            <br>

            <strong>DRIVER</strong>

            <hr>

            <div class="seat-grid">

                ${seatHTML}

            </div>

            <div class="seat-legend">

                <div class="legend-item">
                    <span class="legend-box available-box"></span>
                    Available
                </div>

                <div class="legend-item">
                    <span class="legend-box selected-box"></span>
                    Selected
                </div>

                <div class="legend-item">
                    <span class="legend-box booked-box"></span>
                    Booked
                </div>

            </div>

            <div class="seat-info">

                <p>
                    Selected Seats:
                    ${selectedSeats.length > 0
                        ? selectedSeats.join(", ")
                        : "None"}
                </p>

                <p>Fare Per Seat: ₹${currentFare}</p>

                <p>Total Price: ₹${totalPrice}</p>

            </div>

            <button
                type="button"
                class="confirm-seat-btn"
                onclick="confirmSeats()">

                Confirm Seats

            </button>

        </div>

    `;
}


// 9. SELECT OR DESELECT SEATS

function toggleSeat(seatNumber) {

    if (bookedSeats.includes(seatNumber)) {
        return;
    }

    if (selectedSeats.includes(seatNumber)) {

        selectedSeats = selectedSeats.filter(
            seat => seat !== seatNumber
        );

    } else {

        if (selectedSeats.length >= currentPassengers) {

            alert(
                "You can select only " +
                currentPassengers +
                " seats."
            );

            return;
        }

        selectedSeats.push(seatNumber);
    }

    displaySeats();
}


// 10. CONFIRM BUS BOOKING - SAVE IN MONGODB

async function confirmSeats() {

    if (selectedSeats.length !== currentPassengers) {
        alert("Please select seats for all passengers.");
        return;
    }

    // Get logged-in customer information
    const loggedInUser = JSON.parse(
        localStorage.getItem("rideNowUser") || "null"
    );

    if (!loggedInUser) {
        alert("Please login before booking your bus ticket.");
        window.location.href = "login.html";
        return;
    }

    const bookingCustomerName = loggedInUser.name;
    const bookingCustomerEmail = loggedInUser.email;
    const bookingCustomerMobile = loggedInUser.mobile;

    const totalPrice = selectedSeats.length * currentFare;

    const seats = selectedSeats.slice().sort(
        (a, b) => a - b
    );

    const busResults = document.getElementById("busResults");

    busResults.innerHTML = "<p>Saving your booking...</p>";

    try {

        const response = await fetch(
            "http://localhost:5000/api/bookings",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    userId: loggedInUser.id,

                    customerName: bookingCustomerName,
                    customerMobile: bookingCustomerMobile,
                    customerEmail: bookingCustomerEmail,

                    source: journeySource,
                    destination: journeyDestination,

                    travelDate: journeyDate,

                    passengers: currentPassengers,
                    seats: seats,

                    busName: currentBusName,

                    ticketPrice: totalPrice

                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                "Booking could not be saved."
            );
        }

        const bookingId = data.booking.bookingId;

        saveBooking({

            id: bookingId,
            type: "Bus",

            customerName: bookingCustomerName,

            source: journeySource,
            destination: journeyDestination,

            date: journeyDate,

            details: currentBusName + " | Seats: " + seats.join(", "),

            fare: totalPrice,

            status: "Confirmed"

        });

        busResults.innerHTML = `

            <div class="ticket-card">

                <h2>RideNow</h2>

                <h3>YOUR TRAVEL TICKET</h3>

                <hr>

                <h3>Booking ID: ${escapeHTML(bookingId)}</h3>

                <p><strong>Booking Status:</strong> Confirmed</p>

                <hr>

                <h3>Customer Details</h3>

                <p>Name: ${escapeHTML(bookingCustomerName)}</p>

                <p>Mobile: ${escapeHTML(bookingCustomerMobile)}</p>

                <p>Email: ${escapeHTML(bookingCustomerEmail)}</p>

                <hr>

                <h3>Journey Details</h3>

                <p>From: ${escapeHTML(journeySource)}</p>

                <p>To: ${escapeHTML(journeyDestination)}</p>

                <p>Travel Date: ${escapeHTML(journeyDate)}</p>

                <hr>

                <h3>Bus Details</h3>

                <p>Bus: ${escapeHTML(currentBusName)}</p>

                <p>Passengers: ${currentPassengers}</p>

                <p>Selected Seats: ${seats.join(", ")}</p>

                <hr>

                <h2>Total Fare: ₹${totalPrice}</h2>

                <p>Thank you for choosing RideNow!</p>

            </div>

            <button
                type="button"
                class="print-ticket-btn"
                onclick="window.print()">

                Print Ticket

            </button>

        `;

    } catch (error) {

        console.error("Booking save error:", error);

        busResults.innerHTML = `

            <p>Unable to save your booking.</p>

            <p>${escapeHTML(error.message)}</p>

            <p>Please check that the RideNow backend is running and try again.</p>

        `;
    }
}


// 11. USER REGISTRATION

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name =
            document.getElementById("fullName").value.trim();

        const password =
            document.getElementById("registerPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message =
            document.getElementById("registerMessage");

        if (password !== confirmPassword) {

            message.style.color = "red";

            message.textContent = "Passwords do not match!";

            return;
        }

        message.style.color = "green";

        message.textContent =
            "Registration form validated successfully! Welcome, " +
            name +
            ". Backend registration is not connected yet.";

        registerForm.reset();

    });
}


// 12. USER LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;

        const message =
            document.getElementById("loginMessage");

        if (!email || !password) {

            message.style.color = "red";

            message.textContent = "Please enter all details.";

            return;
        }

        message.style.color = "#1565c0";

        message.textContent =
            "Login form validated! Real account verification will be implemented in the backend.";

    });
}

// 13. PROJECT INITIALIZATION

console.log("RideNow application loaded successfully!");