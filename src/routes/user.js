const { Router } = require('express')
const userController = require('../controller/userController')
const authGuard = require('../middleware/authGuard')
const { isAdmin, isUser } = require('../middleware/rbac')

const userRoutes = Router()




userRoutes.get('/', authGuard, isAdmin, userController.getallUsers) //authGuard, isUser,


module.exports = userRoutes