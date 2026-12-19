
const tripService = require("../services/tripService")
const { uploadToCloudinary } = require("../config/cloudinary")
const { createTripSchema, updateTripSchema } = require("../schema/trip")


// multipart forms send every value as text, so numbers are converted here
const readNumbers = (body) => {
    const result = { ...body }
    if (result.durationMinutes !== undefined) result.durationMinutes = Number(result.durationMinutes)
    if (result.price !== undefined) result.price = Number(result.price)
    if (result.totalSeats !== undefined) result.totalSeats = Number(result.totalSeats)
    // one checkbox arrives as a string, several arrive as an array
    if (result.amenities !== undefined) result.amenities = [].concat(result.amenities).filter(Boolean)
    return result
}

const uploadImages = async (files) => {
    if (!files || files.length === 0) return []
    const uploads = await Promise.all(
        files.map((file) => uploadToCloudinary(file.buffer, 'digital-yatayat/trips'))
    )
    return uploads.map((result) => result.secure_url)
}


class TripController {
    createTrip = async (req, res, next) => {
        try {
            const payload = readNumbers(req.body)
            const parsed = createTripSchema.parse(payload)

            const image_urls = await uploadImages(req.files)

            const resp = await tripService.create({ ...payload, ...parsed, image_urls })
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }

    }

    listTrips = async (req, res, next) => {
        try {
            const resp = await tripService.listPublic(req.query)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    listManage = async (req, res, next) => {
        try {
            const resp = await tripService.listManage()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    listById = async (req, res, next) => {
        try {
            const { id } = req.params

            const resp = await tripService.listById(id)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    updateTrip = async (req, res, next) => {
        try {
            const { id } = req.params
            const payload = readNumbers(req.body)
            const parsed = updateTripSchema.parse(payload)

            // new photos replace the old ones, no photos keeps what is there
            const image_urls = await uploadImages(req.files)

            const resp = await tripService.updateById(id, {
                ...payload,
                ...parsed,
                ...(image_urls.length > 0 && { image_urls })
            })
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    deleteTrip = async (req, res, next) => {
        try {
            const { id } = req.params
            const resp = await tripService.deleteById(id)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

}



const tripController = new TripController()


module.exports = tripController
