import { type NextFunction, type Request, type Response } from "express";
import mongoose from "mongoose";
import contactModel from "../models/contacts.models.js";

export async function getAllContacts(req: Request, res: Response) {
    try {

        // const { page = 1, limit = 4 } = req.query;

        // const options = {
        //     page: Number(page),
        //     limit: Number(limit)
        // }

        // const result = await contactModel.paginate({}, options);

        // res.render("home", {
        //     totalDocs: result.totalDocs,
        //     limit: result.limit,
        //     totalPages: result.totalPages,
        //     currentPage: result.page,
        //     counter: result.pagingCounter,
        //     hasPrevPage: result.hasPrevPage,
        //     hasNextPage: result.hasNextPage,
        //     prevPage: result.prevPage,
        //     nextPage: result.nextPage,
        //     contacts: result.docs
        // })

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 3;

        const skip = (page - 1) * limit;

        const contacts = await contactModel.find().skip(skip).limit(limit);

        const totalDocs = await contactModel.countDocuments();

        const totalPages = Math.ceil(totalDocs / limit);

        res.render("home", {
            contacts,
            totalDocs,
            limit,
            totalPages,
            currentPage: page,
            counter: skip + 1,
            hasPrevPage: page > 1,
            hasNextPage: page < totalPages,
            prevPage: page > 1 ? page - 1 : null,
            nextPage: page < totalPages ? page + 1 : null,
        })
    } catch (error) {
        res.render("500", { message: error });
    }
}

export async function getContact(req: Request, res: Response) {

    const id = req.params.id

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.render('404', { message: "Invalid Id" });
    }

    try {
        const contact = await contactModel.findById(id);
        if (!contact) {
            return res.render('404', { message: "Contact not found." });

        }

        res.render("show-contact", { contact })
    } catch (error) {
        res.render('500', { message: error });
    }
}

export function addContactPage(req: Request, res: Response) {
    res.render('add-contact', {
        errors: {},
        data: {}
    })
}

export async function createContact(req: Request, res: Response, next: NextFunction) {

    try {
        const data = req.body;

        if (!req.file) {
            return res.status(400).render("add-contact", {
                errors: {
                    profileImg: { msg: "No file uploaded" }
                },
                data: req.body
            });
        }

        const contactData = {
            ...data,
            profileImg: req.file.filename
        }

        await contactModel.create(contactData);
        res.redirect('/');
    } catch (error) {
        next(error)
    }
}

export async function updateContactPage(req: Request, res: Response) {
    const id = req.params.id

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.render('404', { message: "Invalid Id" });
    }

    try {
        const contact = await contactModel.findById(id);
        if (!contact) {
            res.render('404', { message: "Contact not found" });
        }

        res.render("update-contact", { contact, errors: {} })
    } catch (error) {
        res.render("500", { message: error });
    }
}

export async function updateContact(req: Request, res: Response) {

    const id = req.params.id

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.render('404', { message: "Invalid Id" });
    }

    if (!req.file) {
        return res.status(400).render("update-contact", {
            errors: {
                profileImg: { msg: "No file uploaded" }
            },
            contact: { _id: id, ...req.body }
        });
    }

    try {
        const contactData = {
            ...req.body,
            profileImg: req.file.filename
        };
        const contact = await contactModel.findByIdAndUpdate(id, contactData);
        if (!contact) {
            return res.render('404', { message: "Contact not found" });
        }

        res.redirect('/')
    } catch (error) {
        res.render("500", { message: error });
    }
}

export async function deleteContact(req: Request, res: Response) {

    const id = req.params.id

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.render('404', { message: "Invalid Id" });
    }

    try {
        const contact = await contactModel.findByIdAndDelete(id);
        if (!contact) {
            res.render('404', { message: "Contact not found" });
        }

        res.redirect('/')
    } catch (error) {
        res.render("500", { message: error });
    }
}