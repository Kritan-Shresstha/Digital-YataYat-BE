const { Router } = require('express')
const authGuard = require('../middleware/authGuard')
const { isAdmin } = require('../middleware/rbac')
const bookingController = require('../controller/bookingController')
const paymentController = require('../controller/paymentController')

const bookingRoutes = Router()




bookingRoutes.post('/', authGuard, bookingController.createBooking)
bookingRoutes.post('/esewa/verify', authGuard, paymentController.verifyEsewa)
bookingRoutes.post('/:id/pay/esewa', authGuard, paymentController.startEsewa)
bookingRoutes.get('/mine', authGuard, bookingController.myBookings)
bookingRoutes.get('/stats', authGuard, isAdmin, bookingController.stats)
bookingRoutes.get('/', authGuard, isAdmin, bookingController.allBookings)
bookingRoutes.get('/:id', authGuard, bookingController.getBooking)
bookingRoutes.patch('/:id/cancel', authGuard, bookingController.cancelBooking)
bookingRoutes.patch('/:id/paid', authGuard, isAdmin, bookingController.markPaid)



module.exports = bookingRoutes
