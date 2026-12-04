import express from "express";
import { connectDB } from "./config/database.js";
import contactRouter from "./routes/contacts.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Database
connectDB();

// Middleware
app.set("view engine", 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"))

// Routes
app.use("/", contactRouter);

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
})