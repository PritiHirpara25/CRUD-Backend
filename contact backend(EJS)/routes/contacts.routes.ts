import { Router } from "express";
import * as contactController from "../controller/contacts.controller.js";

const contactRouter = Router();

contactRouter.get("/", contactController.getAllContacts)

contactRouter.get("/show-contact/:id", contactController.getContact)

contactRouter.get("/add-contact", contactController.addContactPage)

contactRouter.post("/add-contact", contactController.createContact)

contactRouter.get("/update-contact/:id", contactController.updateContactPage)

contactRouter.post("/update-contact/:id", contactController.updateContact)

contactRouter.get("/delete-contact/:id", contactController.deleteContact)

export default contactRouter;