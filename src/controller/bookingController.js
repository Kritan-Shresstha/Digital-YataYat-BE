const bookingService = require("../services/bookingService")
const { createBookingSchema } = require("../schema/booking")


class BookingController {
    createBooking = async (req, res, next) => {
        try {
            const payload = createBookingSchema.parse(req.body)
            const resp = await bookingService.create(req.currentUserId, payload)
            res.status(201).json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    myBookings = async (req, res, next) => {
        try {
            const resp = await bookingService.listMine(req.currentUserId)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    allBookings = async (req, res, next) => {
        try {
            const resp = await bookingService.listAll()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    getBooking = async (req, res, next) => {
        try {
            const resp = await bookingService.getById(req.params.id, req.currentUserId, req.userRole)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    cancelBooking = async (req, res, next) => {
        try {
            const resp = await bookingService.cancel(req.params.id, req.currentUserId, req.userRole)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    markPaid = async (req, res, next) => {
        try {
            const resp = await bookingService.markPaid(req.params.id)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    stats = async (req, res, next) => {
        try {
            const resp = await bookingService.stats()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }
}



const bookingController = new BookingController()


module.exports = bookingController
