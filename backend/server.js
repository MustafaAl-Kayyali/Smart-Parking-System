const dotenv = require("dotenv");
dotenv.config();

const app = require("./app");
const connectDB = require("./config/DBconfig");
const { startNoShowScheduler } = require("./jobs/noShowScheduler");

const port = process.env.PORT || 3000;

connectDB()
    .then(() => {
        startNoShowScheduler();
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    })
    .catch((err) => {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    });
