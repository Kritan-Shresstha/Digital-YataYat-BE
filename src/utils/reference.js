const crypto = require('crypto')

// No 0/O or 1/I so the code is easy to read out over the phone
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

const generateReference = () => {
    const bytes = crypto.randomBytes(6)
    let code = ''
    for (const byte of bytes) {
        code += ALPHABET[byte % ALPHABET.length]
    }
    return `DY-${code}`
}

module.exports = generateReference
