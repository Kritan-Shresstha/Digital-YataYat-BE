
const Operator = require("../models/operatorModal")
const Trip = require("../models/tripModal")
const ServerError = require("../utils/serverError")

class OperatorService {
    create = async (payload) => {
        const existing = await Operator.findOne({ name: payload.name })
        if (existing) {
            throw new ServerError(`Operator already exists`, 409)
        }
        const resp = await Operator.create(payload)
        return resp
    }
    // public list: only operators that are switched on
    listActive = async () => {
        return await Operator.find({ is_active: true }).sort({ name: 1 })
    }
    // admin list: everything
    listAll = async () => {
        return await Operator.find().sort({ name: 1 })
    }
    updateById = async (id, payload) => {
        if (payload.name) {
            const duplicate = await Operator.findOne({ name: payload.name, _id: { $ne: id } })
            if (duplicate) {
                throw new ServerError('Operator already exists', 409)
            }
        }
        const updated = await Operator.findByIdAndUpdate(id, payload, { new: true, runValidators: true })
        if (!updated) {
            throw new ServerError(`Operator not found`, 404)
        }
        return updated
    }
    deleteById = async (id) => {
        const hasTrips = await Trip.exists({ operatorId: id })
        if (hasTrips) {
            throw new ServerError('This operator still has trips. Delete the trips or switch the operator off instead.', 409)
        }
        const deleted = await Operator.findByIdAndDelete(id)
        if (!deleted) {
            throw new ServerError('Operator not found', 404)
        }
        return deleted
    }
}



const operatorService = new OperatorService()


module.exports = operatorService
