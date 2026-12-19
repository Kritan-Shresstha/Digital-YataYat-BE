const paymentService = require("../services/paymentService")
const z = require('zod')

class PaymentController {
    startEsewa = async (req, res, next) => {
        try {
            const resp = await paymentService.startEsewa(req.params.id, req.currentUserId)
            res.json({ data: resp })
        } catch (error) {
            next(error)
        }
    }

    verifyEsewa = async (req, res, next) => {
        try {
            const { data } = z.object({ data: z.string().min(1) }).parse(req.body)
            const bookingId = await paymentService.verifyEsewa(data, req.currentUserId)
            res.json({ data: { bookingId }, message: 'Payment confirmed' })
        } catch (error) {
            next(error)
        }
    }
}

module.exports = new PaymentController()
