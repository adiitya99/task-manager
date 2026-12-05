const mongoose = require('mongoose')

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000
        })

        console.log('MongoDB Connected Successfully!')
    } catch (error) {
        console.error('MongoDB Connection Failed:', error.message)

        if (error.reason?.servers) {
            for (const [address, server] of error.reason.servers) {
                console.log('\nServer:', address)
                console.log('Server error:', server.error?.message || 'No detailed error available')
            }
        }

        process.exit(1)
    }
}

module.exports = connectDB