import express from "express";
import { connectDB } from "./config/database.js";
import contactRouter from "./routes/contacts.routes.js";
import { errorMiddlware } from "./middlewares/error.middleware.js";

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


app.use(errorMiddlware);

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
})