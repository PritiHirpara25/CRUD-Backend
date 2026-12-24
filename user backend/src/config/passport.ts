import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import config from "./config.js";

interface GoogleUserInfo {
    email: string;
    email_verified: boolean;
    name?: string;
    picture?: string;
}

passport.use(new GoogleStrategy(
    {
        clientID: config.GOOGLE_CLIENT_ID,
        clientSecret: config.GOOGLE_CLIENT_SECRET,
        callbackURL: config.GOOGLE_CALLBACK_URL
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            const response = await fetch(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            );

            if (!response.ok) {
                return done(new Error("Failed to fetch Google user info"), false);
            }

            const googleUser = await response.json() as GoogleUserInfo;

            return done(null, { ...profile, emailVerified: googleUser.email_verified })

        } catch (error) {
            return done(error as Error, false);
        }
    }
))

export default passport;