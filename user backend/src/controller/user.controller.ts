import type { Request, Response } from "express";
import userModel from "../models/users.model.js";

async function getAllUsers(req: Request, res: Response) {
    try {
        const users = await userModel.find();
        return res.status(200).json({
            message: "User fetched successfully",
            users
        })
    } catch (error) {
        return res.status(500).json({
            message: error
        })
    }
}

async function createUser(req: Request, res: Response) {
    try {
        const { name, email, phone, role } = req.body;

        const isAlreadyExists = await userModel.findOne({ name });

        if (isAlreadyExists) {
            return res.status(209).json({
                message: "Name is already exists"
            })
        }

        await userModel.create({ name, email, phone, role });
        return res.status(201).json({
            message: "User created Successfully!"
        })
    } catch (error) {
        return res.status(500).json({
            message: error
        })
    }

}

async function getUserById(req: Request, res: Response) {

}

async function updateUser(req: Request, res: Response) {

}

async function deleteUser(req: Request, res: Response) {

}

export { getAllUsers, getUserById, createUser, updateUser, deleteUser }