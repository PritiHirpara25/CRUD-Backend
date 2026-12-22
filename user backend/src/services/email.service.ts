import nodemailer from "nodemailer";
import config from "../config/config.js";

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: config.SMTP_USER,
        pass: config.SMTP_PASS
    }
})

export const sendEmail = async (email: string, username: string) => {
    await transporter.sendMail({
        from: config.SMTP_USER,
        to: email,
        subject: "New login detected",
        html: `
        <h2>Hello ${username}!</h2>
        <p>You have successfully logged into your account.</p>
        <p>If this wasn't you, please secure your account.</p>
        <br/>
        <p>Thank you!</p>
        `
    })
}