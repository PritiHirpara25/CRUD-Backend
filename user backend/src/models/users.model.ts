import mongoose, { type PaginateModel } from "mongoose";
import mongoosePaginate from 'mongoose-paginate-v2';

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

userSchema.plugin(mongoosePaginate);

const userModel = mongoose.model<IUser,PaginateModel<IUser>>("users", userSchema);

export type { IUser };
export default userModel;