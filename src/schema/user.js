const z = require('zod')


const userSchema = z.object({
    name: z.string(),
    email: z.string(),
    password: z.string()
});


const loginSchema = z.object({
    email: z.string(),
    password: z.string()
});






const forgotPasswordSchema = z.object({
    email: z.string().trim().toLowerCase().email()
});

const resetPasswordSchema = z.object({
    token: z.string().min(1),
    password: z.string().min(8).max(64)
});


module.exports = { userSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema }