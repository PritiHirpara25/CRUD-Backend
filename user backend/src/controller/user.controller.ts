import type { Request, Response } from "express";
import userModel, { type IUser } from "../models/users.model.js";
import mongoose from "mongoose";
import getErrorMessage from "../utilities/common.js";
import path from "node:path";
import fs from 'fs/promises';
import { sendSMS } from "../services/sms.service.js";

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

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 3;
        const skip = (page - 1) * limit;
        const filter: mongoose.QueryFilter<IUser> = { createdBy: req.user.id }
        const search = req.query.search;

        if (typeof search === "string" && search.trim() !== "") {
            filter.name = {
                $regex: search,
                $options: "i"
            }
        }

        const users = await userModel.find(filter).skip(skip).limit(limit);

        const totalDocs = await userModel.countDocuments(filter);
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

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            })
        }

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const user = await userModel.create({
            name,
            email,
            phone,
            role,
            profileImg: req.file?.filename,
            createdBy: req.user.id
        });

        const smsMessage = `Hello, ${name} your account has been created in Priti hirpara workspace`

        await sendSMS(user.phone!, smsMessage);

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

async function getUserById(req: Request, res: Response) {
    try {
        const user = await userModel.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        return res.status(200).json({
            message: "User fetched sucessfully",
            user
        })

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

async function updateUser(req: Request, res: Response) {

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            message: "Invalid id"
        })
    }

    if (!req.user) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const deleteImage = async (filename?: string) => {
        if (!filename) return;

        const filePath = path.join(
            process.cwd(),
            'src/uploads',
            path.basename(filename)
        );

        try {
            await fs.unlink(filePath)
        } catch (error) {
            console.log("Failed to delete profile image: ", error);
        }

    }

    try {

        // Find user with ownership check
        const existingUser = await userModel.findOne({
            _id: id,
            createdBy: req.user.id
        });

        // If user not found, delete newly uploaded image
        if (!existingUser) {
            await deleteImage(req.file?.filename)
            return res.status(404).json({
                message: "User not found"
            })
        }

        // Prepare updated data
        const updatedData = {
            ...req.body,
            ...(req.file && {
                profileImg: req.file.filename
            })
        }

        // Update user in database
        const user = await userModel.findOneAndUpdate(
            {
                _id: id,
                createdBy: req.user.id
            },
            updatedData,
            { new: true, runValidators: true }
        );

        if (!user) {
            await deleteImage(req.file?.filename);

            return res.status(404).json({
                message: "User not found"
            });
        }

        // If new image uploaded, delete old image
        if (req.file && existingUser.profileImg) {
            await deleteImage(existingUser.profileImg);
        }

        return res.status(200).json({
            message: "User updated successfully!",
            user
        });

    } catch (error) {

        // If update fails, delete newly uploaded image
        await deleteImage(req.file?.filename);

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

    if (!req.user) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {

        const user = await userModel.findOneAndDelete({
            _id: id,
            createdBy: req.user.id
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found!"
            })
        }

        if (user.profileImg) {
            const filePath = path.join(process.cwd(), 'src/uploads', user.profileImg);

            try {
                await fs.unlink(filePath)
            } catch (error) {
                console.log("Failed to delete profile image: ", error);
            }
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