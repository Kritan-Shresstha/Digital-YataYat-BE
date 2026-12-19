const z = require('zod')
const { MAX_SEATS_PER_BOOKING } = require('../constants/transport')



const createBookingSchema = z.object({
    tripId: z.string().min(1, 'Trip is required'),
    seats: z
        .array(z.string())
        .min(1, 'Choose at least one seat')
        .max(MAX_SEATS_PER_BOOKING, `You can book up to ${MAX_SEATS_PER_BOOKING} seats at a time`),
    passengerName: z.string().trim().min(2, 'Enter the passenger name'),
    phone: z.string().trim().regex(/^(\+977[- ]?)?9[78]\d{8}$/, 'Enter a valid Nepali mobile number'),
});



module.exports = { createBookingSchema }
