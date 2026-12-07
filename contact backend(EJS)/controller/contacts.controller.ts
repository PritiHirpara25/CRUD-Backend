import { type Request, type Response } from "express";
import mongoose from "mongoose";
import contactModel from "../models/contacts.models.js";

export async function getAllContacts(req: Request, res: Response) {
    try {

        const { page = 1, limit = 4 } = req.query;

        const options = {
            page: Number(page),
            limit: Number(limit)
        }

        const result = await contactModel.paginate({}, options);

        res.render("home", {
            totalDocs: result.totalDocs,
            limit: result.limit,
            totalPages: result.totalPages,
            currentPage: result.page,
            counter: result.pagingCounter,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            contacts: result.docs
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
    res.render('add-contact')
}

export async function createContact(req: Request, res: Response) {

    try {
        const data = req.body;
        await contactModel.create(data);
        res.redirect('/');
    } catch (error) {
        res.render("500", { message: error })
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

        res.render("update-contact", { contact })
    } catch (error) {
        res.render("500", { message: error });
    }
}

export async function updateContact(req: Request, res: Response) {

    const id = req.params.id

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.render('404', { message: "Invalid Id" });
    }

    try {
        const contact = await contactModel.findByIdAndUpdate(id, req.body);
        if (!contact) {
            res.render('404', { message: "Contact not found" });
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