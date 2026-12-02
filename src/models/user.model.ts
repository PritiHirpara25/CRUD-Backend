import mongoose, { Document } from "mongoose";

interface IUser extends Document {
    username: string;
    email: string;
    password: string;
}

const userSchema = new mongoose.Schema<IUser>({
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

const userModel = mongoose.model<IUser>("users", userSchema);

export default userModel;