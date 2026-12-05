import type { Request, Response } from "express";
import userModel, { type IUser } from "../models/users.model.js";

function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Internal server error";
}

async function getAllUsers(_req: Request, res: Response) {
    try {
        const users = await userModel.find();
        return res.status(200).json({
            message: "User fetched successfully",
            users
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

        const isAlreadyExists = await userModel.findOne({ name });

        if (isAlreadyExists) {
            return res.status(409).json({
                message: "Name is already exists"
            });
        }

        await userModel.create({ name, email, phone, role });
        return res.status(201).json({
            message: "User created Successfully!"
        });
    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

async function getUserById(_req: Request, _res: Response): Promise<void> {

}

async function updateUser(_req: Request, _res: Response): Promise<void> {

}

async function deleteUser(_req: Request, _res: Response): Promise<void> {

}

export { getAllUsers, getUserById, createUser, updateUser, deleteUser };