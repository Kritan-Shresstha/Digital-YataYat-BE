const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { cloudinaryUrl, port } = require('./environment')

// Cloudinary is loaded lazily so a broken install can never stop the server from starting.
let client = null
const getClient = () => {
    if (client !== null) return client
    if (!cloudinaryUrl) {
        client = false
        return client
    }
    try {
        const cloudinary = require('cloudinary').v2
        cloudinary.config({ secure: true, cloudinary_url: cloudinaryUrl })
        client = cloudinary
    } catch (error) {
        console.log('Cloudinary could not be loaded, saving uploads locally instead:', error.message)
        client = false
    }
    return client
}

// Fallback: store the file in public/uploads (served by express.static)
const saveLocally = async (fileBuffer, folder) => {
    const dir = path.join(__dirname, '../../public/uploads')
    await fs.promises.mkdir(dir, { recursive: true })
    const name = `${folder}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.jpg`
    await fs.promises.writeFile(path.join(dir, name), fileBuffer)
    const base = process.env.PUBLIC_URL || `http://localhost:${port}`
    return { secure_url: `${base}/uploads/${name}` }
}

const uploadToCloudinary = (fileBuffer, folder = 'categories') => {
    const cloudinary = getClient()
    if (!cloudinary) return saveLocally(fileBuffer, folder)

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) {
                    // Cloudinary refused the upload (wrong key/secret, blocked network...). Keep the app working.
                    console.log('Cloudinary upload failed, saving locally instead:', error.message || error)
                    return saveLocally(fileBuffer, folder).then(resolve, reject)
                }
                resolve(result);
            }
        );
        stream.end(fileBuffer);
    });
};

module.exports = { uploadToCloudinary };
