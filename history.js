// ==================================
// RIDENOW - BOOKING HISTORY
// ==================================

const API_URL = "http://localhost:5000/api/bookings";

// Display only the logged-in user's bookings

async function displayHistory() {

    const historyContainer =
        document.getElementById("bookingHistory");

    const loggedInUser = JSON.parse(
        localStorage.getItem("rideNowUser") || "null"
    );

    if (!loggedInUser || !loggedInUser.id) {

        historyContainer.textContent =
            "Please login to view your bookings.";

        return;
    }

    historyContainer.innerHTML =
        "<p>Loading booking history...</p>";

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(loggedInUser.id)}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch booking history.");
        }

        const bookings = await response.json();

        historyContainer.innerHTML = "";

        if (!Array.isArray(bookings) || bookings.length === 0) {

            historyContainer.textContent =
                "No bookings found. Start your journey with RideNow!";

            return;
        }

        bookings.forEach(function(booking) {

            const card = document.createElement("div");

            card.className = "history-card";

            const title = document.createElement("h3");

            title.textContent = "Bus Booking";

            card.appendChild(title);

            const details = [
                ["Booking ID", booking.bookingId],
                ["Customer", booking.customerName],
                ["Mobile", booking.customerMobile],
                ["Email", booking.customerEmail],
                ["From", booking.source],
                ["To", booking.destination],
                ["Travel Date", new Date(booking.travelDate).toLocaleDateString()],
                ["Bus", booking.busName],
                ["Passengers", booking.passengers],
                ["Seats", booking.seats.join(", ")],
                ["Total Fare", "₹" + booking.ticketPrice],
                ["Status", "Confirmed"]
            ];

            details.forEach(function(item) {

                const paragraph = document.createElement("p");

                paragraph.textContent =
                    item[0] + ": " + item[1];

                card.appendChild(paragraph);

            });

            historyContainer.appendChild(card);

        });

    } catch (error) {

        console.error("History error:", error);

        historyContainer.innerHTML =
            "<p>Unable to load booking history. Please check the backend server.</p>";

    }

}

// Load history when page opens

displayHistory();