import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);


import app from './app.js';
import config from './config/config.js';
import connectDB from './config/database.js';

const PORT = Number(config.PORT) || 8000;


async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        })
    } catch (error) {
        console.log("Database connection failed:", error);
        process.exit(1);
    }
}

startServer();
