const crypto = require('crypto')

// eSewa ePay v2. The defaults are eSewa's public TEST credentials, so it works
// out of the box in test mode. For real money set the ESEWA_* values in .env.
const config = () => ({
    productCode: process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST',
    secretKey: process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q',
    formUrl: process.env.ESEWA_FORM_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
        statusUrl: process.env.ESEWA_STATUS_URL || 'https://uat.esewa.com.np/api/epay/transaction/status/',
})

const sign = (message) =>
    crypto.createHmac('sha256', config().secretKey).update(message).digest('base64')

// "total_amount=100,transaction_uuid=abc,product_code=EPAYTEST"
const buildMessage = (fields, names) => names.map((n) => `${n}=${fields[n]}`).join(',')

module.exports = { config, sign, buildMessage }