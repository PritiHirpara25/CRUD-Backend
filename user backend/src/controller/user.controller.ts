import type { Request, Response } from "express";
import userModel, { type IUser } from "../models/users.model.js";
import mongoose from "mongoose";

function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Internal server error";
}

async function getAllUsers(req: Request, res: Response) {
    try {

        // const { page = 1, limit = 2 } = req.query;

        // const options = {
        //     page: Number(page),
        //     limit: Number(limit)
        // }

        // const result = await userModel.paginate({}, options);

        // return res.status(200).json({
        //     message: "User fetched successfully",
        //     users: result.docs,
        //     totalDocs: result.totalDocs,
        //     limit: result.limit,
        //     totalPages: result.totalPages,
        //     currentPage: result.page,
        //     counter: result.pagingCounter,
        //     hasPrevPage: result.hasPrevPage,
        //     hasNextPage: result.hasNextPage,
        //     prevPage: result.prevPage,
        //     nextPage: result.nextPage,
        // });

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 3;

        const skip = (page - 1) * limit;

        const users = await userModel.find().skip(skip).limit(limit);

        const totalDocs = await userModel.countDocuments();

        const totalPages = Math.ceil(totalDocs / limit);

        return res.status(200).json({
            message: "User fetched successfully",
            users,
            totalDocs,
            limit,
            totalPages,
            currentPage: page,
            counter: skip + 1,
            hasPrevPage: page > 1,
            hasNextPage: page < totalPages,
            prevPage: page > 1 ? page - 1 : null,
            nextPage: page < totalPages ? page + 1 : null,
        });


    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

async function createUser(req: Request<Record<string, string>, unknown, IUser>, res: Response) {
    try {
        const { name, email, phone, role } = req.body;

        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            })
        }

        const user = await userModel.create({
            name,
            email,
            phone,
            role,
            profileImg: req.file?.filename
        });

        return res.status(201).json({
            message: "User created Successfully!",
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

async function getUserById(_req: Request, _res: Response): Promise<void> {

}

async function updateUser(req: Request, res: Response) {

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            message: "Invalid id"
        })
    }

    const updatedData = {
        ...req.body,
        ...(req.file && {
            prfileImg: req.file.filename
        })
    }

    try {
        const user = await userModel.findByIdAndUpdate(
            id,
            updatedData,
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        return res.status(200).json({
            message: "User updated successfully!",
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }

}

async function deleteUser(req: Request, res: Response) {

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            message: "Invalid id"
        })
    }

    try {

        const user = await userModel.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found!"
            })
        }

        return res.status(200).json({
            message: "User deleted successfully!"
        })

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        })
    }

}

export { getAllUsers, getUserById, createUser, updateUser, deleteUser };