
const mongoose = require("mongoose")
const Trip = require("../models/tripModal")
const Operator = require("../models/operatorModal")
const Booking = require("../models/bookingModal")
const ServerError = require("../utils/serverError")
const escapeRegex = require("../utils/escapeRegex")
const { shapeTrip } = require("../utils/shape")

const DAY = 24 * 60 * 60 * 1000

// query strings can also arrive as arrays or objects, so only accept plain text
const text = (value) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

class TripService {
    create = async (payload) => {
        delete payload.seatsBooked
        const operator = await Operator.findById(payload.operatorId)
        if (!operator) {
            throw new ServerError('Operator not found', 404)
        }
        const trip = await Trip.create(payload)
        return trip
    }

    // Public search: upcoming, active trips only
    listPublic = async (query) => {
        const filter = { is_active: true, departure: { $gte: new Date() } }

        const from = text(query.from)
        const to = text(query.to)
        const date = text(query.date)
        const vehicleType = text(query.vehicleType)
        const operatorId = text(query.operatorId)

        if (from) filter.from = new RegExp(`^${escapeRegex(from)}$`, 'i')
        if (to) filter.to = new RegExp(`^${escapeRegex(to)}$`, 'i')
        if (vehicleType) filter.vehicleType = vehicleType
        if (operatorId && mongoose.isValidObjectId(operatorId)) filter.operatorId = operatorId
        if (query.featured === 'true') filter.is_featured = true

        // date is a Nepal calendar day (YYYY-MM-DD), Nepal is UTC+05:45
        if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            const start = new Date(`${date}T00:00:00+05:45`)
            if (!isNaN(start.getTime())) {
                const end = new Date(start.getTime() + DAY)
                filter.departure = { $gte: new Date(Math.max(start.getTime(), Date.now())), $lt: end }
            }
        }

        const limit = Math.min(parseInt(query.limit) || 100, 200)

        const trips = await Trip.find(filter).sort({ departure: 1 }).limit(limit).populate('operatorId').lean().exec()
        return trips
            .filter((trip) => trip.operatorId && trip.operatorId.is_active)
            .map(shapeTrip)
    }

    // Admin list: every trip, newest departure first
    listManage = async () => {
        const trips = await Trip.find().sort({ departure: -1 }).populate('operatorId').lean().exec()
        return trips.map(shapeTrip)
    }

    listById = async (id) => {
        const trip = await Trip.findById(id).populate('operatorId').lean().exec()
        if (!trip) {
            throw new ServerError('Trip not found', 404)
        }
        return shapeTrip(trip)
    }

    updateById = async (id, payload) => {
        const trip = await Trip.findById(id)
        if (!trip) {
            throw new ServerError('Trip not found', 404)
        }

        // changing the seat count would break seats people have already picked
        if (payload.totalSeats !== undefined && payload.totalSeats !== trip.totalSeats && trip.seatsBooked.length > 0) {
            throw new ServerError('Seats cannot be changed after bookings have been made.', 409)
        }

        if (payload.operatorId) {
            const operator = await Operator.findById(payload.operatorId)
            if (!operator) {
                throw new ServerError('Operator not found', 404)
            }
        }

        const from = (payload.from ?? trip.from).toLowerCase()
        const to = (payload.to ?? trip.to).toLowerCase()
        if (from === to) {
            throw new ServerError('From and To must be different cities', 400)
        }

        // the booked seats list is owned by the booking service
        delete payload.seatsBooked

        const updated = await Trip.findByIdAndUpdate(id, payload, { new: true, runValidators: true })
        return updated
    }

    deleteById = async (id) => {
        const hasBookings = await Booking.exists({ tripId: id })
        if (hasBookings) {
            throw new ServerError('This trip already has bookings. Switch it off instead of deleting it.', 409)
        }
        const deleted = await Trip.findByIdAndDelete(id)
        if (!deleted) {
            throw new ServerError('Trip not found', 404)
        }
        return deleted
    }
}



const tripService = new TripService()


module.exports = tripService
