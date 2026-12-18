const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");

const connectDB = require("./db");
const User = require("./models/user");
const Booking = require("./models/Booking");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Sample bus templates
const busTemplates = [
    {
        id: 1,
        name: "RideNow Express",
        price: 650,
        type: "AC Sleeper"
    },
    {
        id: 2,
        name: "RideNow Travels",
        price: 750,
        type: "AC Seater"
    },
    {
        id: 3,
        name: "City Travels",
        price: 900,
        type: "Non-AC Sleeper"
    }
];

// Home route
app.get("/", (req, res) => {
    res.send("RideNow Server is Running!");
});

// Get buses
app.get("/api/buses", (req, res) => {
    res.json(busTemplates);
});

// Search buses
app.get("/api/buses/search", (req, res) => {
    const source = req.query.source?.trim();
    const destination = req.query.destination?.trim();

    if (!source || !destination) {
        return res.status(400).json({
            message: "Please provide source and destination."
        });
    }

    if (source.toLowerCase() === destination.toLowerCase()) {
        return res.status(400).json({
            message: "Source and destination cannot be the same."
        });
    }

    const results = busTemplates.map(bus => ({
        id: bus.id,
        name: `${bus.name} - ${source} to ${destination}`,
        source,
        destination,
        price: bus.price,
        type: bus.type
    }));

    res.json(results);
});

// Check booked seats
app.get("/api/bookings/booked-seats", async (req, res) => {
    try {
        const { busName, travelDate } = req.query;

        if (!busName || !travelDate) {
            return res.status(400).json({
                message: "Bus name and travel date are required."
            });
        }

        const requestedDate = new Date(travelDate);

        if (isNaN(requestedDate.getTime())) {
            return res.status(400).json({
                message: "Invalid travel date."
            });
        }

        const startDate = new Date(requestedDate);
        startDate.setUTCHours(0, 0, 0, 0);

        const endDate = new Date(startDate);
        endDate.setUTCDate(endDate.getUTCDate() + 1);

        const bookings = await Booking.find({
            busName,
            travelDate: {
                $gte: startDate,
                $lt: endDate
            }
        });

        const bookedSeats = bookings.flatMap(
            booking => booking.seats || []
        );

        res.json(bookedSeats);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch booked seats.",
            error: error.message
        });
    }
});

// Create a booking
app.post("/api/bookings", async (req, res) => {
    try {
        const {
            userId,
            customerName,
            customerMobile,
            customerEmail,
            source,
            destination,
            travelDate,
            passengers,
            seats,
            busName,
            ticketPrice,
            paymentMethod
        } = req.body;

        // Check user
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                message: "Invalid user account. Please log in again."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(401).json({
                message: "User account not found. Please log in again."
            });
        }

        // Validate booking details
        if (
            !customerName ||
            !customerMobile ||
            !customerEmail ||
            !source ||
            !destination ||
            !busName
        ) {
            return res.status(400).json({
                message: "Please provide all booking details."
            });
        }

        if (
            !Array.isArray(seats) ||
            seats.length !== Number(passengers) ||
            seats.length === 0
        ) {
            return res.status(400).json({
                message: "Please select the correct number of seats."
            });
        }

        if (
            seats.some(seat =>
                !Number.isInteger(seat) || seat < 1 || seat > 20
            ) ||
            new Set(seats).size !== seats.length
        ) {
            return res.status(400).json({
                message: "Invalid or duplicate seat numbers."
            });
        }

        const requestedDate = new Date(travelDate);

        if (isNaN(requestedDate.getTime())) {
            return res.status(400).json({
                message: "Invalid travel date."
            });
        }

        if (
            !Number.isInteger(Number(passengers)) ||
            Number(passengers) < 1 ||
            Number(passengers) > 20
        ) {
            return res.status(400).json({
                message: "Invalid passenger count."
            });
        }

        if (!Number.isFinite(Number(ticketPrice)) || Number(ticketPrice) < 0) {
            return res.status(400).json({
                message: "Invalid ticket price."
            });
        }

        // Validate payment method
        const selectedPayment = paymentMethod || "Cash";

        if (!["Demo UPI", "Demo Card", "Cash"].includes(selectedPayment)) {
            return res.status(400).json({
                message: "Invalid payment method."
            });
        }

        const paymentStatus =
            selectedPayment === "Cash"
                ? "Pending (Cash)"
                : "Paid (Demo)";

        const transactionId =
            selectedPayment === "Cash"
                ? "Not Applicable"
                : "DEMO-" + randomUUID();

        const startDate = new Date(requestedDate);
        startDate.setUTCHours(0, 0, 0, 0);

        const endDate = new Date(startDate);
        endDate.setUTCDate(endDate.getUTCDate() + 1);

        // Check whether selected seats are already booked
        const existingBookings = await Booking.find({
            busName,
            source,
            destination,
            travelDate: {
                $gte: startDate,
                $lt: endDate
            }
        });

        const bookedSeats = existingBookings.flatMap(
            booking => booking.seats || []
        );

        const unavailableSeats = seats.filter(
            seat => bookedSeats.includes(seat)
        );

        if (unavailableSeats.length > 0) {
            return res.status(409).json({
                message: "Some selected seats are already booked.",
                unavailableSeats
            });
        }

        // Save booking and payment details in MongoDB
        const booking = new Booking({
            userId: user._id,
            customerName,
            customerMobile,
            customerEmail,
            source,
            destination,
            travelDate: startDate,
            passengers: Number(passengers),
            seats,
            busName,
            ticketPrice: Number(ticketPrice),
            paymentMethod: selectedPayment,
            paymentStatus,
            transactionId,
            bookingId: randomUUID()
        });

        await booking.save();

        res.status(201).json({
            message: "Booking successful!",
            booking
        });

    } catch (error) {
        console.error("Booking error:", error);

        res.status(500).json({
            message: "Unable to create booking.",
            error: error.message
        });
    }
});

// Register account
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;

        if (!name || !email || !mobile || !password) {
            return res.status(400).json({
                message: "Please enter all details."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = new User({
            name,
            email: normalizedEmail,
            mobile,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Registration failed.",
            error: error.message
        });
    }
});

// Login account
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        res.json({
            message: "Login successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed.",
            error: error.message
        });
    }
});

// Get bookings for one user
app.get("/api/bookings/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        const bookings = await Booking.find({
            userId
        }).sort({ createdAt: -1 });

        res.json(bookings);

    } catch (error) {
        console.error("History error:", error);

        res.status(500).json({
            message: "Unable to fetch booking history.",
            error: error.message
        });
    }
});

// Start server after MongoDB connects
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`RideNow server running at http://localhost:${PORT}`);
        });
    })
    .catch(error => {
        console.error("Failed to start RideNow:", error.message);
        process.exit(1);
    });
