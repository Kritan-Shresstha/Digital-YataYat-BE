const { Router } = require('express')
const operatorController = require('../controller/operatorController')
const authGuard = require('../middleware/authGuard')
const { isAdmin } = require('../middleware/rbac')
const upload = require('../middleware/uploader')

const operatorRoutes = Router()




operatorRoutes.get('/', operatorController.listOperators)
operatorRoutes.get('/manage', authGuard, isAdmin, operatorController.listManage)
operatorRoutes.post('/', authGuard, isAdmin, upload.single('image'), operatorController.createOperator)
operatorRoutes.put('/:id', authGuard, isAdmin, upload.single('image'), operatorController.updateOperator)
operatorRoutes.delete('/:id', authGuard, isAdmin, operatorController.deleteOperator)


module.exports = operatorRoutes
