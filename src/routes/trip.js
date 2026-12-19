const { Router } = require('express')
const authGuard = require('../middleware/authGuard')
const { isAdmin } = require('../middleware/rbac')
const upload = require('../middleware/uploader')
const tripController = require('../controller/tripController')

const tripRoutes = Router()




tripRoutes.get('/', tripController.listTrips)
// keep /manage above /:id so it is not read as an id
tripRoutes.get('/manage', authGuard, isAdmin, tripController.listManage)
tripRoutes.get('/:id', tripController.listById)
tripRoutes.post('/', authGuard, isAdmin, upload.array('images'), tripController.createTrip)
tripRoutes.put('/:id', authGuard, isAdmin, upload.array('images'), tripController.updateTrip)
tripRoutes.delete('/:id', authGuard, isAdmin, tripController.deleteTrip)



module.exports = tripRoutes
