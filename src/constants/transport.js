// Only reputed, scheduled coach services are sold on Digital Yatayat.
const vehicleTypes = ['Luxury Coach', 'Sleeper Coach', 'Tourist Coach', 'Electric Coach']

const amenityList = [
    'Air conditioning',
    'Wi-Fi',
    'Reclining seats',
    'Charging port',
    'Refreshments',
    'Washroom',
    'Blanket and pillow',
    'Live location',
]

const bookingStatus = {
    confirmed: 'CONFIRMED',
    cancelled: 'CANCELLED'
}

const paymentStatus = {
    pending: 'PENDING',
    paid: 'PAID'
}

const MAX_SEATS_PER_BOOKING = 6

module.exports = { vehicleTypes, amenityList, bookingStatus, paymentStatus, MAX_SEATS_PER_BOOKING }
