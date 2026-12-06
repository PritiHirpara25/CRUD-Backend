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
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: [true, "Email is unique"]
    },
    phone: {
        type: String,
    },
    role: {
        type: String,
        required: [true, "Role is required"],
        enum: {
            values: ["admin", "viewer", "editor"],
            message: "Invalid Role."
        }
    },
})

const userModel = mongoose.model<IUser>("users", userSchema);

export type { IUser };
export default userModel;