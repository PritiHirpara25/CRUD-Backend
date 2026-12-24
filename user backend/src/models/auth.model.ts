import mongoose, { Document } from "mongoose";

interface IAuthUser extends Document {
    username?: string;
    email: string;
    password?: string;
    googleId?: string;
    profileImage?: string
}

const authUserSchema = new mongoose.Schema<IAuthUser>({
    username: {
        type: String,
        unique: true,
        sparse: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true
    },
    password: {
        type: String
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    profileImage: {
        type: String
    }
})

const authUserModel = mongoose.model<IAuthUser>("authUsers", authUserSchema);

export default authUserModel;