const mongoose = require("mongoose")
const { bookingStatus, paymentStatus } = require("../constants/transport")


const bookingSchema = new mongoose.Schema({
    reference: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true,
        index: true
    },
    seats: {
        type: [String],
        required: true
    },
    passengerName: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: Object.values(bookingStatus),
        default: bookingStatus.confirmed
    },
    paymentStatus: {
        type: String,
        enum: Object.values(paymentStatus),
        default: paymentStatus.pending
    },
        cancelledAt: {
        type: Date
    },
    // online payment details (eSewa)
    payment: {
        method: String,
        transactionUuid: String,
        transactionCode: String,
        paidAt: Date
    }
}, {
    timestamps: true
})

module.exports = mongoose.model("Booking", bookingSchema)
