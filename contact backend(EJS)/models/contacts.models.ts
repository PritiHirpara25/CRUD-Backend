import mongoose, { type PaginateModel } from "mongoose";
import mongoosePaginate from 'mongoose-paginate-v2';

interface IContact {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: string;
    profileImg: string
}

const contactSchema = new mongoose.Schema<IContact>({
    first_name: {
        type: String
    },
    last_name: {
        type: String
    },
    email: {
        type: String
    },
    phone: {
        type: String
    },
    address: {
        type: String
    },
    profileImg: {
        type: String
    }
});

contactSchema.plugin(mongoosePaginate);

const contactModel = mongoose.model<IContact, PaginateModel<IContact>>("Contact", contactSchema);

export default contactModel;