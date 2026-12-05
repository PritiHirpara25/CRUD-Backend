import mongoose from "mongoose";

interface IUser extends Document {
    name: string;
    email: string;
    phone: string;
    role: string
};

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        unique: [true, "Name is unique"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
    },
    phone: {
        type: String,
    },
    role: {
        type: String,
        required: [true, "Name is required"]
    },
})

const userModel = mongoose.model<IUser>("users", userSchema);

export default userModel;