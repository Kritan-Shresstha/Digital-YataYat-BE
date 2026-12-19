
const { Router } = require('express')
const authRoutes = require('./auth')
const userRoutes = require('./user')
const operatorRoutes = require('./operator')
const tripRoutes = require('./trip')
const bookingRoutes = require('./booking')

const router = Router()



// all routes 
router.use("/auth", authRoutes)
router.use("/user", userRoutes)
router.use("/operator", operatorRoutes)
router.use("/trip", tripRoutes)
router.use("/booking", bookingRoutes)






module.exports = router

