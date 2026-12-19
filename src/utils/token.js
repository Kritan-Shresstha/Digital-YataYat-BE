var jwt = require('jsonwebtoken');
const environments = require("../config/environment")

const generateAccessToken = (payload) => {
    const token = jwt.sign(payload, environments.jwtAccessSecret, { expiresIn: environments.accessTokenExpireTime });
    return token
}

const generateRefreshToken = (payload) => {
    const token = jwt.sign(payload, environments.jwtRefreshSecret, { expiresIn: environments.refreshTokenExpireTime });
    return token
}

const generateVerificationToken = (payload) => {
    const token = jwt.sign(payload, environments.jwtAccessSecret, { expiresIn: environments.accessTokenExpireTime });
    return token
}

const verifyAccessToken = (token) => {
    return jwt.verify(token, environments.jwtAccessSecret);
};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, environments.jwtRefreshSecret);
};

const verifyEmailVerificationToken = (token) => {
    return jwt.verify(token, environments.jwtAccessSecret);
};

// Reset tokens are signed with the access secret + the user's current password hash,
// so once the password changes the token stops working (single use).
const generateResetToken = (user) => {
    return jwt.sign({ id: user._id }, environments.jwtAccessSecret + user.password, { expiresIn: process.env.RESET_TOKEN_EXPIRE || '1h' });
};

const getResetTokenUserId = (token) => {
    const decoded = jwt.decode(token);
    return decoded && decoded.id;
};

const verifyResetToken = (token, user) => {
    return jwt.verify(token, environments.jwtAccessSecret + user.password);
};


module.exports = { generateResetToken, getResetTokenUserId, verifyResetToken, generateAccessToken, generateRefreshToken, generateVerificationToken, verifyEmailVerificationToken, verifyAccessToken, verifyRefreshToken }