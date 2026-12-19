const authService = require("../services/authService")
const { userSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require("../schema/user")
const Cookies = require('cookies')

class AuthController {
    login = async (req, res, next) => {
        try {
            const payload = req.body
            loginSchema.parse(payload)
            const data = await authService.login(payload)
            const cookies = new Cookies(req, res);
            // cookies.set('accessToken', data.accessToken, {
            //     httpOnly: true,
            //     secure: process.env.NODE_ENV === 'production',
            //     sameSite: 'lax',
            //     maxAge: 24 * 60 * 60 * 1000, // 1 day
            //     path: '/',
            // });
            // cookies.set('refreshToken', data.accessToken, {
            //     httpOnly: true,
            //     secure: process.env.NODE_ENV === 'production',
            //     sameSite: 'lax',
            //     maxAge: 24 * 60 * 60 * 1000, // 1 day
            //     path: '/',
            // });
            res.json({
                data: data
            })
        } catch (error) {
            next(error)
        }

    }
    register = async (req, res, next) => {
        try {
            const payload = req.body
            userSchema.parse(payload)
            const data = await authService.register(payload)
            const cookies = new Cookies(req, res);

            cookies.set('accessToken', data.data.accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000, // 1 day
                path: '/',
            });
            cookies.set('refreshToken', data.data.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000, // 1 day
                path: '/',
            });
            res.json({
                message: data
            })
        } catch (error) {
            next(error)
        }

    }
    verifyEmail = async (req, res, next) => {
        try {
            const { token } = req.body
            await authService.verifyEmail(token)
            res.json({
                // data: response,
                message: "Email Verified Success"
            })

        } catch (error) {
            next(error)
        }

    }
    forgotPassword = async (req, res, next) => {
        try {
            const { email } = forgotPasswordSchema.parse(req.body)
            await authService.forgotPassword(email)
            res.json({ message: "If that email is registered, a reset link has been sent." })
        } catch (error) {
            next(error)
        }
    }
    resetPassword = async (req, res, next) => {
        try {
            const { token, password } = resetPasswordSchema.parse(req.body)
            await authService.resetPassword(token, password)
            res.json({ message: "Password reset successful" })
        } catch (error) {
            next(error)
        }
    }
    refresh = async (req, res, next) => {
        try {
            const token = req.refreshToken
            const userId = req.currentUserId
            const resp = await authService.refresh(userId, token)
            res.json({
                data: resp,
                message: "Access token Verified Success"
            })
        } catch (error) {
            next(error)
        }
    }

    me = async (req, res, next) => {
        try { 
            const userId = req.currentUserId
            const resp = await authService.me(userId)
            res.json({
                data: resp
            })

        } catch (error) {
            next(error)
        }
    }

    logout = async (req, res, next) => {
        try {
            const cookies = new Cookies(req, res);

            const options = {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                expires: new Date(0), // expire immediately
            };

            cookies.set('accessToken', null, options);
            cookies.set('refreshToken', null, options);

            res.status(200).json({ message: 'Logged out successfully' });
        } catch (error) {
            next(error);
        }
    };
}



const authController = new AuthController()


module.exports = authController