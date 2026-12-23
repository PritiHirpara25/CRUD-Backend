import Twilio from "twilio";
import config from "../config/config.js";

const client = Twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN);

export const sendSMS = async (phonenumber: string, message: string) => {
    try {

        const result = await client.messages.create({
            body: message,
            from: config.TWILIO_PHONE_NUMBER,
            to: phonenumber
        });

        return {
            sid: result.sid,
            message: "SMS send successfully"
        };

    } catch (error: any) {
        console.log("SMS Error:", error.message);

        return {
            error: error.message,
            message: "Failed to send SMS"
        }
    }
}
