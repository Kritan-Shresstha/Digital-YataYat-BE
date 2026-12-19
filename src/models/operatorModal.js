const mongoose = require("mongoose")


const operatorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    headOffice: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    // logo, uploaded to Cloudinary
    image_url: {
        type: String
    },
    is_active: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
})



module.exports = mongoose.model("Operator", operatorSchema)
