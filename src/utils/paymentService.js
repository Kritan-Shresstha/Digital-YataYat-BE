const crypto = require('crypto')
const Booking = require("../models/bookingModal")
const Trip = require("../models/tripModal")
const ServerError = require("../utils/serverError")
const environments = require("../config/environment")
const { config, sign, buildMessage } = require("../utils/esewa")
const { bookingStatus, paymentStatus } = require("../constants/transport")

// where eSewa sends the person back to
const frontendOrigin = () => {
    if (process.env.FRONTEND_URL) return process.env.FRONTEND_URL.replace(/\/$/, '')
    try {
        return new URL(environments.frontendVerifyUrl).origin
    } catch {
        return 'http://localhost:5173'
    }
}

class PaymentService {
    // Build the signed form the browser posts to eSewa
    startEsewa = async (bookingId, userId) => {
        const booking = await Booking.findById(bookingId)
        if (!booking || booking.userId.toString() !== userId) {
            throw new ServerError('Booking not found', 404)
        }
        if (booking.status === bookingStatus.cancelled) {
            throw new ServerError('This booking is cancelled', 400)
        }
        if (booking.paymentStatus === paymentStatus.paid) {
            throw new ServerError('This ticket is already paid', 400)
        }

        const { productCode, formUrl } = config()
        // a fresh id for every attempt, so a failed try can be repeated
        const transactionUuid = `${booking.reference}-${crypto.randomBytes(3).toString('hex')}`
        const amount = String(booking.totalPrice)

        booking.payment = { ...(booking.payment?.toObject?.() ?? {}), method: 'ESEWA', transactionUuid }
        await booking.save()

        const signedFieldNames = 'total_amount,transaction_uuid,product_code'
        const fields = {
            amount,
            tax_amount: '0',
            total_amount: amount,
            transaction_uuid: transactionUuid,
            product_code: productCode,
            product_service_charge: '0',
            product_delivery_charge: '0',
            success_url: `${frontendOrigin()}/payment/esewa/success`,
            failure_url: `${frontendOrigin()}/bookings/${booking.id}?payment=failed`,
            signed_field_names: signedFieldNames,
        }
        fields.signature = sign(buildMessage(fields, signedFieldNames.split(',')))

        return { url: formUrl, fields }
    }

    // eSewa redirects back with ?data=<base64 json>. Check it really came from eSewa.
    verifyEsewa = async (data, userId) => {
        const invalid = new ServerError('We could not confirm this payment', 400)

        let result
        try {
            result = JSON.parse(Buffer.from(String(data), 'base64').toString('utf8'))
        } catch {
            throw invalid
        }

        // 1. the signature must match, otherwise the data was tampered with
        const names = String(result.signed_field_names || '').split(',')
        const expected = sign(buildMessage(result, names))
        const a = Buffer.from(expected)
        const b = Buffer.from(String(result.signature || ''))
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
            throw invalid
        }

        // 2. find the booking this attempt belongs to
        const booking = await Booking.findOne({ 'payment.transactionUuid': result.transaction_uuid })
        if (!booking || booking.userId.toString() !== userId) {
            throw new ServerError('Booking not found', 404)
        }
        if (booking.paymentStatus === paymentStatus.paid) {
            return booking.id // already handled, e.g. the page was reloaded
        }
        if (result.status !== 'COMPLETE') {
            throw new ServerError('The payment was not completed', 400)
        }
        if (Number(String(result.total_amount).replace(/,/g, '')) !== booking.totalPrice || result.product_code !== config().productCode) {
            throw invalid
        }

        // 3. ask eSewa directly as well. Only an explicit "not complete" blocks the ticket.
        try {
            const { statusUrl, productCode } = config()
            const qs = new URLSearchParams({
                product_code: productCode,
                total_amount: String(booking.totalPrice),
                transaction_uuid: result.transaction_uuid,
            })
            const resp = await fetch(`${statusUrl}?${qs}`)
            if (resp.ok) {
                const status = await resp.json()
                if (status?.status && status.status !== 'COMPLETE') {
                    throw new ServerError('eSewa has not confirmed this payment', 400)
                }
            }
        } catch (error) {
            if (error instanceof ServerError) throw error
            console.log('eSewa status check skipped:', error.message)
        }

        if (booking.status === bookingStatus.cancelled) {
            // paid after cancelling: put the seats back under this booking
            const reserved = await Trip.findOneAndUpdate(
                { _id: booking.tripId, seatsBooked: { $nin: booking.seats } },
                { $push: { seatsBooked: { $each: booking.seats } } }
            )
            if (!reserved) {
                throw new ServerError('Payment received but the seats were taken. Please contact Digital Yatayat.', 409)
            }
            booking.status = bookingStatus.confirmed
            booking.cancelledAt = undefined
        }

        booking.paymentStatus = paymentStatus.paid
        booking.payment.transactionCode = result.transaction_code
        booking.payment.paidAt = new Date()
        await booking.save()
        return booking.id
    }
}

module.exports = new PaymentService()
