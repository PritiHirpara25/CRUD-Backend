import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import morgan from 'morgan';
import path from 'node:path';
import config from './config/config.js';
import { csrfSynchronisedProtection } from './config/csrf.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import authRouter from './routes/auth.route.js';
import csrfRouter from './routes/csrf.routes.js';
import userRouter from './routes/user.route.js';

const app = express();

app.use(cors({
    origin: config.CLIENT_URL,
    credentials: true
}))

app.use(morgan("dev"));
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "src/uploads")));
app.use(cookieParser());
app.use(session({
    secret: "784512",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        sameSite: "lax",
        secure: false
    }
}))

app.use(csrfSynchronisedProtection)

app.use("/api", csrfRouter);
app.use("/api/auth", authRouter);
app.use("/api", userRouter);

app.use((_req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

app.use(errorMiddleware);

export default app;