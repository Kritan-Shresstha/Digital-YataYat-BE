
const Trip = require("../models/tripModal")
const Booking = require("../models/bookingModal")
const Operator = require("../models/operatorModal")
const ServerError = require("../utils/serverError")
const generateReference = require("../utils/reference")
const { generateSeatLabels } = require("../utils/seats")
const { shapeBooking } = require("../utils/shape")
const { bookingStatus, paymentStatus } = require("../constants/transport")
const { userRoles } = require("../constants/role")

const populateBooking = [
    { path: 'tripId', populate: { path: 'operatorId' } },
    { path: 'userId', select: 'name email' }
]

class BookingService {
    create = async (userId, payload) => {
        const { tripId, seats, passengerName, phone } = payload

        const trip = await Trip.findById(tripId)
        if (!trip || !trip.is_active) {
            throw new ServerError('This trip is not available', 404)
        }
        if (trip.departure.getTime() <= Date.now()) {
            throw new ServerError('This coach has already left', 400)
        }

        // every seat must exist on this coach, and none can be repeated
        const validSeats = new Set(generateSeatLabels(trip.totalSeats))
        const uniqueSeats = [...new Set(seats)]
        if (uniqueSeats.length !== seats.length || !uniqueSeats.every((seat) => validSeats.has(seat))) {
            throw new ServerError('One or more seats are not valid for this coach', 400)
        }

        // Reserve the seats in one step. The filter only matches if none of them are
        // taken, so two people cannot get the same seat even if they click together.
        const reserved = await Trip.findOneAndUpdate(
            { _id: tripId, seatsBooked: { $nin: uniqueSeats } },
            { $push: { seatsBooked: { $each: uniqueSeats } } },
            { new: true }
        )
        if (!reserved) {
            throw new ServerError('Someone just took one of those seats. Please pick again.', 409)
        }

        try {
            const booking = await Booking.create({
                reference: generateReference(),
                userId,
                tripId,
                seats: uniqueSeats,
                passengerName,
                phone,
                totalPrice: trip.price * uniqueSeats.length
            })
            return await this.getById(booking.id, userId, userRoles.user)
        } catch (error) {
            // booking failed, so give the seats back
            await Trip.updateOne({ _id: tripId }, { $pull: { seatsBooked: { $in: uniqueSeats } } })
            throw error
        }
    }

    listMine = async (userId) => {
        const bookings = await Booking.find({ userId }).sort({ createdAt: -1 }).populate(populateBooking).lean().exec()
        return bookings.map(shapeBooking)
    }

    listAll = async () => {
        const bookings = await Booking.find().sort({ createdAt: -1 }).limit(300).populate(populateBooking).lean().exec()
        return bookings.map(shapeBooking)
    }

    getById = async (id, userId, role) => {
        const booking = await Booking.findById(id).populate(populateBooking).lean().exec()
        if (!booking) {
            throw new ServerError('Booking not found', 404)
        }
        const ownerId = booking.userId?._id?.toString() ?? booking.userId?.toString()
        if (role !== userRoles.admin && ownerId !== userId) {
            throw new ServerError('Booking not found', 404)
        }
        return shapeBooking(booking)
    }

    cancel = async (id, userId, role) => {
        const booking = await Booking.findById(id)
        const isAdmin = role === userRoles.admin

        if (!booking || (!isAdmin && booking.userId.toString() !== userId)) {
            throw new ServerError('Booking not found', 404)
        }
        if (booking.status === bookingStatus.cancelled) {
            throw new ServerError('This booking is already cancelled', 400)
        }

        const trip = await Trip.findById(booking.tripId)
        if (!isAdmin) {
            if (booking.paymentStatus === paymentStatus.paid) {
                throw new ServerError('This ticket is already paid. Please contact Digital Yatayat to cancel it.', 400)
            }
            if (trip && trip.departure.getTime() <= Date.now()) {
                throw new ServerError('This coach has already left', 400)
            }
        }

        booking.status = bookingStatus.cancelled
        booking.cancelledAt = new Date()
        await booking.save()

        // put the seats back on sale
        await Trip.updateOne({ _id: booking.tripId }, { $pull: { seatsBooked: { $in: booking.seats } } })

        return await this.getById(id, userId, role)
    }

    markPaid = async (id) => {
        const booking = await Booking.findById(id)
        if (!booking) {
            throw new ServerError('Booking not found', 404)
        }
        if (booking.status === bookingStatus.cancelled) {
            throw new ServerError('A cancelled booking cannot be paid', 400)
        }
        booking.paymentStatus = paymentStatus.paid
        await booking.save()
        return await this.getById(id, booking.userId.toString(), userRoles.admin)
    }

    stats = async () => {
        const now = new Date()
        const [operators, upcomingTrips, confirmedBookings, awaitingPayment, paid, latest] = await Promise.all([
            Operator.countDocuments({ is_active: true }),
            Trip.countDocuments({ is_active: true, departure: { $gte: now } }),
            Booking.countDocuments({ status: bookingStatus.confirmed }),
            Booking.countDocuments({ status: bookingStatus.confirmed, paymentStatus: paymentStatus.pending }),
            Booking.aggregate([
                { $match: { status: bookingStatus.confirmed, paymentStatus: paymentStatus.paid } },
                { $group: { _id: null, revenue: { $sum: '$totalPrice' }, seatsSold: { $sum: { $size: '$seats' } } } }
            ]),
            Booking.find().sort({ createdAt: -1 }).limit(6).populate(populateBooking).lean().exec()
        ])

        return {
            operators,
            upcomingTrips,
            confirmedBookings,
            awaitingPayment,
            revenue: paid[0]?.revenue ?? 0,
            seatsSold: paid[0]?.seatsSold ?? 0,
            latestBookings: latest.map(shapeBooking)
        }
    }
}



const bookingService = new BookingService()


module.exports = bookingService

