const User = require("../models/userModal")
const RefreshToken = require("../models/refreshToken")
const ServerError = require('../utils/serverError')
const { generateResetToken, getResetTokenUserId, verifyResetToken, generateAccessToken, generateVerificationToken, generateRefreshToken, verifyEmailVerificationToken } = require("../utils/token")
const sendDynamicEmail = require('../helpers/mail/index')
const bcrypt = require('bcrypt');
const pug = require('pug');
const environments = require("../config/environment");
const { parseExpireDays } = require('../utils/dateParser')


// verifyAccessToken


// const cookies = new Cookies()
class AuthService {
    register = async (payload) => {
        const data = payload

        const user = await User.find({
            email: payload.email
        })
        if (user.length > 0) {
            throw new ServerError("Email already exists", 409);
        }
        const hashPassword = bcrypt.hashSync(payload.password, 10)

        const newPayload = {
            ...payload, password: hashPassword
        }

        const newUser = await User.create(newPayload)

        // token
        const accessToken = generateAccessToken({
            id: newUser._id
        })
        const refreshToken = generateRefreshToken({
            id: newUser._id
        })

        const verificationToken = generateVerificationToken({
            id: newUser._id
        })



        // transport.sendMail({
        //     from: "info@khem.com",
        //     to: newUser.email,
        //     subject: "Hello from Mailtrap",
        //     text: "This is a test e-mail message."
        // }, (error, info) => {
        //     if (error) {
        //         return console.log(error);
        //     }
        //     console.log("Message sent: %s", info.messageId);
        // });
        const html = pug.renderFile('./src/helpers/template/verifyEmail.pug', {
            appName: 'Digital Yatayat',
            name: newUser.name,
            email: newUser.email,
            verificationUrl: `${environments.frontendVerifyUrl}?token=${verificationToken}`,
            expiryHours: 1,
            currentYear: new Date().getFullYear()
        });
        sendDynamicEmail("", newUser?.email, "Confirm your Digital Yatayat account", html)



        return {
            data: {
                accessToken, refreshToken,
                user: {
                    name: newUser.name,
                    id: newUser?._id,
                    email: newUser?.email,
                    role: newUser?.role,
                    isVerified: newUser?.isVerified
                }
            },
            message: "user register successful"
        }

    }
    verifyEmail = async (token) => {
        try {
            // jwt verify 
            const decoded = verifyEmailVerificationToken(token)
            console.log("verify", decoded)
            if (decoded.id) {
                await User.updateOne({
                    _id: decoded.id
                }, {
                    isVerified: true
                },)
            }

        } catch (error) {
            throw error
        }
    }
    login = async (payload) => {
        // 1. check user
        const user = await User.findOne({
            email: payload.email
        })
        if (!user) {
            throw new ServerError("User does not exist", 401)
        }
        if (!user?.isVerified) {
            throw new ServerError("Please verify email", 401)
        }
        // 2. password verify
        const isVerifiedPassword = bcrypt.compareSync(payload.password, user.password)

        if (!isVerifiedPassword) {
            throw new ServerError("Password does not match", 401)
        }
        /// token generate
        const accessToken = generateAccessToken({
            id: user._id
        })
        const refreshToken = generateRefreshToken({
            id: user._id
        })


        const tokenExp = parseExpireDays(environments.refreshTokenExpireTime)
        console.log("tokenExpDate", tokenExp)
        // [0]
        const expiresAt = new Date()
        expiresAt.setDate(
            expiresAt.getDate() + tokenExp
        )
        // save refresh token to db
        await RefreshToken.create({
            userId: user.id,
            token: refreshToken,
            expiresAt
        })
        return {
            accessToken, refreshToken, user: {
                name: user.name,
                id: user?._id,
                email: user?.email,
                role: user?.role,
                isVerified: user?.isVerified
            }
        }
    }
    refresh = async (userId, token) => {
        const existingToken = await RefreshToken.findOne({
            token: token,
            userId,
            revokedAt: null
        })
        if (!existingToken) {
            throw new ServerError("Please provide a valid refresh token", 401)
        }
        const isExpired = existingToken.expiresAt < new Date()
        if (isExpired) {
            throw new ServerError("Refresh token is expired", 401)
        }
        const accessToken = generateAccessToken({
            id: userId
        })
        const refreshToken = generateRefreshToken({
            id: userId
        })
        if (existingToken) {
            await existingToken.updateOne({
                revokedAt: new Date(),
            });
        }
        const tokenExp = parseExpireDays(environments.refreshTokenExpireTime)
        const expiresAt = new Date()
        expiresAt.setDate(
            expiresAt.getDate() + tokenExp
        )
        await RefreshToken.create({
            userId,
            token: refreshToken,
            expiresAt
        })


        return {
            accessToken,
            refreshToken
        }
    }

    forgotPassword = async (email) => {
        // always resolve the same way so nobody can probe which emails are registered
        const user = await User.findOne({ email: String(email).trim().toLowerCase() })
        if (!user) return
        const token = generateResetToken(user)
        const baseUrl = process.env.FRONTEND_RESET_URL || String(environments.frontendVerifyUrl || '').replace(/verify-email\/?$/, 'reset-password')
        const html = pug.renderFile(require('path').join(__dirname, '../helpers/template/resetPassword.pug'), {
            appName: 'Digital Yatayat',
            name: user.name,
            resetUrl: `${baseUrl}?token=${token}`,
            expiryText: '1 hour',
            currentYear: new Date().getFullYear()
        });
        sendDynamicEmail("", user.email, "Reset your Digital Yatayat password", html)
    }

    resetPassword = async (token, password) => {
        const invalid = new ServerError("This reset link is invalid or has expired", 400)
        const userId = getResetTokenUserId(token)
        if (!userId) throw invalid
        const user = await User.findById(userId)
        if (!user) throw invalid
        try {
            verifyResetToken(token, user)
        } catch (error) {
            throw invalid
        }
        user.password = bcrypt.hashSync(password, 10)
        await user.save()
        // sign out every existing session
        await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() })
    }

    me = async (userId) => {
        const user = await User.findById(userId)
        return user
    }
}



const authService = new AuthService()


module.exports = authService