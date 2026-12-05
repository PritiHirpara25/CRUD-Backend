import mongoose, { Document } from "mongoose";

interface IAuthUser extends Document {
    username: string;
    email: string;
    password: string;
}

const authUserSchema = new mongoose.Schema<IAuthUser>({
    username: {
        type: String,
        required: [true, "Username is required"],
        unique: [true, "Username is unique"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: [true, "Email is unique"]
    },
    password: {
        type: String,
        require: [true, "Password is required"]
    }
})

const authUserModel = mongoose.model<IAuthUser>("authUsers", authUserSchema);

export default authUserModel;