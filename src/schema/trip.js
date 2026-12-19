const z = require('zod')
const { vehicleTypes } = require('../constants/transport')



const tripFields = z.object({
    operatorId: z.string().min(1, 'Choose an operator'),
    from: z.string().trim().min(2, 'Enter the departure city'),
    to: z.string().trim().min(2, 'Enter the destination city'),
    departure: z.coerce.date({ error: 'Enter a valid departure time' }),
    durationMinutes: z.number({ error: 'Enter the trip duration' }).int().min(30, 'Duration must be at least 30 minutes'),
    price: z.number({ error: 'Enter the fare per seat' }).min(1, 'Enter the fare per seat'),
    totalSeats: z.number({ error: 'Enter the number of seats' }).int().min(8, 'A coach needs at least 8 seats').max(60, 'A coach can have at most 60 seats'),
    vehicleType: z.enum(vehicleTypes, { error: 'Choose a vehicle type' }),
});

const createTripSchema = tripFields
    .refine((d) => d.from.toLowerCase() !== d.to.toLowerCase(), {
        message: 'From and To must be different cities',
        path: ['to'],
    })
    .refine((d) => d.departure.getTime() > Date.now(), {
        message: 'Departure must be in the future',
        path: ['departure'],
    });

// When editing, any field can be left out
const updateTripSchema = tripFields.partial();



module.exports = { createTripSchema, updateTripSchema }
