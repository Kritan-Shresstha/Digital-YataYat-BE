// Fills an empty database with an admin account, a few sample operators and
// departures for the next 10 days, so the site has something to show.
//
//   yarn seed
//
// Needs SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.
// The operators below are made-up sample names. Replace them with real ones
// from the dashboard before you go live.

const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const environments = require('./config/environment')
const User = require('./models/userModal')
const Operator = require('./models/operatorModal')
const Trip = require('./models/tripModal')

const operators = [
    {
        name: 'Himal Deluxe Coaches',
        headOffice: 'Kalanki, Kathmandu',
        description: 'Daytime and night coaches between Kathmandu and the western hills, with assigned seats and a steward on board.'
    },
    {
        name: 'Phewa Sleeper Lines',
        headOffice: 'Lakeside, Pokhara',
        description: 'Overnight sleeper coaches with flat berths, blankets and a fixed rest stop.'
    },
    {
        name: 'Rapti Tourist Coaches',
        headOffice: 'Thamel, Kathmandu',
        description: 'Tourist coaches to Chitwan and Lumbini with hotel pickup at Thamel.'
    },
    {
        name: 'Gandaki Electric Yatayat',
        headOffice: 'Bagar, Pokhara',
        description: 'Quiet electric coaches on the Pokhara and Kathmandu highway.'
    }
]

// price is per seat in NPR, duration in minutes, time is Nepal time
const routes = [
    { operator: 'Himal Deluxe Coaches', from: 'Kathmandu', to: 'Pokhara', time: '07:00', duration: 400, price: 1500, vehicleType: 'Luxury Coach', seats: 40, boarding: 'Kalanki bus park', dropping: 'Pokhara tourist bus park', featured: true,
        amenities: ['Air conditioning', 'Reclining seats', 'Charging port', 'Refreshments'] },
    { operator: 'Himal Deluxe Coaches', from: 'Pokhara', to: 'Kathmandu', time: '07:30', duration: 400, price: 1500, vehicleType: 'Luxury Coach', seats: 40, boarding: 'Pokhara tourist bus park', dropping: 'Kalanki bus park',
        amenities: ['Air conditioning', 'Reclining seats', 'Charging port', 'Refreshments'] },
    { operator: 'Gandaki Electric Yatayat', from: 'Kathmandu', to: 'Pokhara', time: '08:30', duration: 420, price: 1700, vehicleType: 'Electric Coach', seats: 36, boarding: 'Kalanki bus park', dropping: 'Pokhara tourist bus park', featured: true,
        amenities: ['Air conditioning', 'Wi-Fi', 'Charging port', 'Live location'] },
    { operator: 'Phewa Sleeper Lines', from: 'Kathmandu', to: 'Pokhara', time: '21:30', duration: 480, price: 2400, vehicleType: 'Sleeper Coach', seats: 24, boarding: 'Kalanki bus park', dropping: 'Pokhara tourist bus park',
        amenities: ['Air conditioning', 'Blanket and pillow', 'Charging port', 'Washroom'] },
    { operator: 'Rapti Tourist Coaches', from: 'Kathmandu', to: 'Chitwan', time: '07:30', duration: 330, price: 1100, vehicleType: 'Tourist Coach', seats: 32, boarding: 'Thamel, Kathmandu Guest House Chowk', dropping: 'Sauraha', featured: true,
        amenities: ['Air conditioning', 'Reclining seats', 'Refreshments'] },
    { operator: 'Rapti Tourist Coaches', from: 'Chitwan', to: 'Kathmandu', time: '10:30', duration: 330, price: 1100, vehicleType: 'Tourist Coach', seats: 32, boarding: 'Sauraha', dropping: 'Thamel, Kathmandu Guest House Chowk',
        amenities: ['Air conditioning', 'Reclining seats', 'Refreshments'] },
    { operator: 'Himal Deluxe Coaches', from: 'Kathmandu', to: 'Lumbini', time: '19:30', duration: 570, price: 2000, vehicleType: 'Luxury Coach', seats: 40, boarding: 'Kalanki bus park', dropping: 'Lumbini Bazaar',
        amenities: ['Air conditioning', 'Reclining seats', 'Charging port', 'Blanket and pillow'] },
    { operator: 'Phewa Sleeper Lines', from: 'Pokhara', to: 'Lumbini', time: '07:00', duration: 360, price: 1300, vehicleType: 'Luxury Coach', seats: 40, boarding: 'Pokhara tourist bus park', dropping: 'Lumbini Bazaar',
        amenities: ['Air conditioning', 'Reclining seats', 'Charging port'] }
]

// today's calendar date in Nepal, as YYYY-MM-DD
const nepalDate = (offsetDays) => {
    const date = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000)
    return date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Kathmandu' })
}

const run = async () => {
    const adminEmail = process.env.SEED_ADMIN_EMAIL
    const adminPassword = process.env.SEED_ADMIN_PASSWORD
    if (!adminEmail || !adminPassword) {
        console.log('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env first.')
        process.exit(1)
    }

    await mongoose.connect(environments.dbUrl)

    // admin account (already verified, so you can log in straight away)
    const existingAdmin = await User.findOne({ email: adminEmail })
    if (existingAdmin) {
        existingAdmin.role = 'ADMIN'
        existingAdmin.isVerified = true
        await existingAdmin.save()
        console.log(`Existing user ${adminEmail} is now an admin.`)
    } else {
        await User.create({
            name: 'Digital Yatayat Admin',
            email: adminEmail,
            password: bcrypt.hashSync(adminPassword, 10),
            role: 'ADMIN',
            isVerified: true
        })
        console.log(`Admin created: ${adminEmail}`)
    }

    // operators
    const operatorIds = {}
    for (const operator of operators) {
        const doc = await Operator.findOneAndUpdate(
            { name: operator.name },
            { $setOnInsert: operator },
            { upsert: true, new: true }
        )
        operatorIds[operator.name] = doc._id
    }

    // trips for the next 10 days
    let created = 0
    for (let day = 1; day <= 10; day++) {
        const date = nepalDate(day)
        for (const route of routes) {
            const departure = new Date(`${date}T${route.time}:00+05:45`)
            const operatorId = operatorIds[route.operator]

            const exists = await Trip.exists({ operatorId, from: route.from, to: route.to, departure })
            if (exists) continue

            await Trip.create({
                operatorId,
                from: route.from,
                to: route.to,
                departure,
                durationMinutes: route.duration,
                price: route.price,
                totalSeats: route.seats,
                vehicleType: route.vehicleType,
                amenities: route.amenities,
                boardingPoint: route.boarding,
                droppingPoint: route.dropping,
                is_featured: !!route.featured && day <= 3
            })
            created++
        }
    }

    console.log(`Sample operators: ${operators.length}. New trips: ${created}.`)
    await mongoose.disconnect()
}

run().catch((error) => {
    console.error(error)
    process.exit(1)
})
