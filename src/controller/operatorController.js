const { createOperatorSchema, updateOperatorSchema } = require("../schema/operator")
const operatorService = require("../services/operatorService")
const { uploadToCloudinary } = require("../config/cloudinary")


class OperatorController {
    createOperator = async (req, res, next) => {
        try {
            const payload = req.body
            const file = req.file
            createOperatorSchema.parse(payload)

            let image_url = null
            if (file) {
                const result = await uploadToCloudinary(file.buffer, 'digital-yatayat/operators')
                image_url = result.secure_url
            }

            const resp = await operatorService.create({ ...payload, image_url })
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }

    }

    // public: active operators
    listOperators = async (req, res, next) => {
        try {
            const resp = await operatorService.listActive()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    // admin: all operators
    listManage = async (req, res, next) => {
        try {
            const resp = await operatorService.listAll()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    updateOperator = async (req, res, next) => {
        try {
            const { id } = req.params
            const payload = { ...req.body }
            const file = req.file
            updateOperatorSchema.parse(payload)

            if (file) {
                const result = await uploadToCloudinary(file.buffer, 'digital-yatayat/operators')
                payload.image_url = result.secure_url
            }

            const resp = await operatorService.updateById(id, payload)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    deleteOperator = async (req, res, next) => {
        try {
            const { id } = req.params
            const resp = await operatorService.deleteById(id)
            res.json({
                data: resp,
            })
        } catch (error) {
            next(error)
        }
    }
}



const operatorController = new OperatorController()


module.exports = operatorController
