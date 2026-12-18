const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    customerName: {
        type: String,
        required: true
    },

    customerMobile: {
        type: String,
        required: true
    },

    customerEmail: {
        type: String,
        required: true
    },

    source: {
        type: String,
        required: true
    },

    destination: {
        type: String,
        required: true
    },

    travelDate: {
        type: Date,
        required: true
    },

    passengers: {
        type: Number,
        required: true,
        min: 1
    },

    seats: {
        type: [Number],
        required: true
    },

    busName: {
        type: String,
        required: true
    },

    ticketPrice: {
        type: Number,
        required: true,
        min: 0
    },

    // Payment Details

    paymentMethod: {
        type: String,
        enum: ["Demo UPI", "Demo Card", "Cash"],
        default: "Cash"
    },

    paymentStatus: {
        type: String,
        enum: ["Paid (Demo)", "Pending (Cash)"],
        default: "Pending (Cash)"
    },

    transactionId: {
        type: String,
        default: "Not Applicable"
    },

    bookingId: {
        type: String,
        unique: true
    }

}, {
    timestamps: true
});

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;