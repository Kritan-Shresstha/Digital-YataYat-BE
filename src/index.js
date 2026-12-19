const express = require('express')
const environments = require('./config/environment')
const routes = require('./routes/index')
const errorHandler = require("./utils/errorHandler")
const cors = require('cors');
const path = require('path')

// Some ISP/router DNS servers cannot answer the SRV lookup that mongodb+srv:// needs
// ("querySrv EBADRESP"). Use public DNS servers for Node's lookups instead.
require('dns').setServers(['8.8.8.8', '1.1.1.1'])

const app = express()

const allowedOrigins = [
    'https://digital-yata-yat-fe.vercel.app',
    'http://localhost:5173'
]

const corsOptions = {
    origin: (origin, callback) => {
        const ok = !origin
            || allowedOrigins.includes(origin)
            || /^https:\/\/digital-yata-yat-[a-z0-9-]+\.vercel\.app$/.test(origin)
        callback(null, ok)
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};




app.use(cors(corsOptions));



const connectDB = require("./config/datbase")



connectDB()


app.use(express.json())


app.use(express.static(path.join(__dirname, '../public')));


app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server Running'
    })
})

app.use("/api", routes)



// error handle middleware
app.use(errorHandler)







// server start
app.listen(environments.port || 4000, (err) => {
    if (err) {
        console.log("Error while starting server:", err.code === 'EADDRINUSE'
            ? `port ${environments.port} is already in use. Stop the other process or change PORT in .env`
            : err.message)
        process.exit(1)
    } else {
        console.log(`server is running on port ${environments.port}`)
    }
})