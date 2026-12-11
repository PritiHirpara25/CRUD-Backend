import { Router } from "express";
import * as contactController from "../controller/contacts.controller.js";
import { registerValidation } from "../validators/contact.validator.js";
import { validate } from "../middlewares/validation.middleware.js";
import upload from "../config/multer.js";

const contactRouter = Router();

contactRouter.get("/", contactController.getAllContacts)

contactRouter.get("/show-contact/:id", contactController.getContact)

contactRouter.get("/add-contact", contactController.addContactPage)

contactRouter.post(
    "/add-contact",
    upload.single("profileImg"),
    registerValidation,
    validate("add-contact"),
    contactController.createContact)

contactRouter.get("/update-contact/:id", contactController.updateContactPage)

contactRouter.post(
    "/update-contact/:id",
    upload.single("profileImg"),
    registerValidation,
    validate("update-contact"),
    contactController.updateContact)

contactRouter.get("/delete-contact/:id", contactController.deleteContact)

export default contactRouter;