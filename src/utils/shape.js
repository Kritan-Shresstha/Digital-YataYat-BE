// The database stores references as operatorId / tripId / userId.
// The frontend wants the full object under a friendlier name, so we reshape here.

const shapeTrip = (trip) => {
    if (!trip) return null
    const { operatorId, ...rest } = trip
    return {
        ...rest,
        operatorId: operatorId?._id ?? operatorId,
        operator: operatorId && operatorId._id ? operatorId : null,
        seatsLeft: trip.totalSeats - (trip.seatsBooked?.length ?? 0)
    }
}

const shapeBooking = (booking) => {
    const { tripId, userId, ...rest } = booking
    return {
        ...rest,
        tripId: tripId?._id ?? tripId,
        trip: tripId && tripId._id ? shapeTrip(tripId) : null,
        userId: userId?._id ?? userId,
        user: userId && userId._id ? { _id: userId._id, name: userId.name, email: userId.email } : null
    }
}

module.exports = { shapeTrip, shapeBooking }
