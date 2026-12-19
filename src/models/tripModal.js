const mongoose = require("mongoose")
const { vehicleTypes } = require("../constants/transport")


const tripSchema = new mongoose.Schema({
    operatorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Operator',
        required: true,
        index: true
    },
    from: {
        type: String,
        required: true,
        trim: true
    },
    to: {
        type: String,
        required: true,
        trim: true
    },
    departure: {
        type: Date,
        required: true,
        index: true
    },
    durationMinutes: {
        type: Number,
        required: true,
        min: 30
    },
    price: {
        type: Number,
        required: true,
        min: 1
    },
    totalSeats: {
        type: Number,
        required: true,
        min: 8,
        max: 60,
        default: 40
    },
    // seat labels that are already taken, e.g. ["1A", "4C"]
    seatsBooked: {
        type: [String],
        default: []
    },
    vehicleType: {
        type: String,
        enum: vehicleTypes,
        required: true
    },
    amenities: {
        type: [String],
        default: []
    },
    boardingPoint: {
        type: String,
        trim: true
    },
    droppingPoint: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    // photos of the coach, uploaded to Cloudinary
    image_urls: {
        type: [String],
        default: []
    },
    is_active: {
        type: Boolean,
        default: true
    },
    is_featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

tripSchema.index({ from: 1, to: 1, departure: 1 })



module.exports = mongoose.model("Trip", tripSchema)
