import mongoose from "mongoose";

interface IUser {
    name: string;
    email: string;
    phone?: string | undefined;
    role: string
};

const userSchema = new mongoose.Schema<IUser>({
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
        required: [true, "Role is required"]
    },
})

const userModel = mongoose.model<IUser>("users", userSchema);

export type { IUser };
export default userModel;