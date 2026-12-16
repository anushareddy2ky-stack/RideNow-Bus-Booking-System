const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const Booking = require("./models/Booking");
const { randomUUID } = require("crypto");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB().then(() => {

    // Sample bus data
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

// Get all sample buses
app.get("/api/buses", (req, res) => {
    res.json(busTemplates);
});

// Search buses for any two different locations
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

    // Generate sample buses for the requested route
    const results = busTemplates.map(bus => ({
        id: bus.id,
        name: `${bus.name} - ${source} to ${destination}`,
        source: source,
        destination: destination,
        price: bus.price,
        type: bus.type
    }));

    res.json(results);
});
    // Home API
    app.get("/", (req, res) => {
        res.send("Welcome to RideNow Backend Server!");
    });

    // Get all buses
    app.get("/api/buses", (req, res) => {
        res.json(buses);
    });

    // Search buses
    app.get("/api/buses/search", (req, res) => {

        const source = req.query.source;
        const destination = req.query.destination;

        if (!source || !destination) {
            return res.status(400).json({
                message: "Please provide source and destination"
            });
        }

        const results = buses.filter(bus =>
            bus.source.toLowerCase() === source.toLowerCase() &&
            bus.destination.toLowerCase() === destination.toLowerCase()
        );

        res.json(results);
    });

    // Get booked seats
    app.get("/api/bookings/booked-seats", async (req, res) => {

        try {
            const { busName, travelDate } = req.query;

            if (!busName || !travelDate) {
                return res.status(400).json({
                    message: "Bus name and travel date are required."
                });
            }

            const startDate = new Date(travelDate + "T00:00:00.000Z");

            if (isNaN(startDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid travel date."
                });
            }

            const endDate = new Date(startDate);
            endDate.setUTCDate(endDate.getUTCDate() + 1);

            const bookings = await Booking.find({
                busName: busName,
                travelDate: {
                    $gte: startDate,
                    $lt: endDate
                }
            }).select("seats");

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

    // Create a new bus booking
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
            ticketPrice
        } = req.body;

        // Check whether the user exists
        if (!userId) {
            return res.status(401).json({
                message: "Please log in before booking."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(401).json({
                message: "User account not found. Please log in again."
            });
        }

        // Validate passenger count and seats
        if (
            !Array.isArray(seats) ||
            seats.length !== Number(passengers) ||
            seats.length === 0
        ) {
            return res.status(400).json({
                message: "Please select the correct number of seats."
            });
        }

        // Validate seat numbers (1 to 20)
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

        // Validate travel date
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

        // Check already booked seats
        const existingBookings = await Booking.find({
            busName: busName,
            source: source,
            destination: destination,
            travelDate: {
                $gte: startDate,
                $lt: endDate
            },
            seats: {
                $in: seats
            }
        });

        if (existingBookings.length > 0) {
            return res.status(409).json({
                message: "One or more selected seats are already booked. Please select different seats."
            });
        }

        // Save booking with user ID
        const booking = new Booking({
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
            bookingId: randomUUID()
        });

        const savedBooking = await booking.save();

        res.status(201).json({
            message: "Booking saved successfully!",
            booking: savedBooking
        });

    } catch (error) {
        res.status(400).json({
            message: "Booking failed",
            error: error.message
        });
    }

});

// USER REGISTRATION
app.post("/api/register", async (req, res) => {   
     try {
        const { name, email, mobile, password } = req.body;

        if (!name || !email || !mobile || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            name,
            email: email.toLowerCase(),
            mobile,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        res.status(500).json({
            message: "Registration failed."
        });
    }
});
    // Get all bookings
    app.get("/api/bookings/:userId", async (req, res) => {

    try {
        const { userId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const bookings = await Booking.find({
            userId: userId
        }).sort({
            createdAt: -1
        });

        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch bookings",
            error: error.message
        });
    }
});
// USER LOGIN
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        res.status(200).json({
            message: "Login successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            message: "Login failed."
        });
    }
});
    // Start server
    app.listen(PORT, () => {
        console.log("RideNow server running at http://localhost:" + PORT);
    });

}).catch(error => {
    console.error("Failed to start RideNow:", error.message);
});