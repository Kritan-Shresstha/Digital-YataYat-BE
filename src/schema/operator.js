const z = require('zod')



const createOperatorSchema = z.object({
    name: z.string().trim().min(2, 'Operator name is required'),
    headOffice: z.string().optional(),
    description: z.string().optional(),
});

const updateOperatorSchema = createOperatorSchema.partial();



module.exports = { createOperatorSchema, updateOperatorSchema }
