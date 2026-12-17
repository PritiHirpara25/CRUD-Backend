import { Router } from "express";
import * as CSRFcontroller from '../controller/csrf.controller.js'

const csrfRouter = Router();

csrfRouter.get("/csrf-token", CSRFcontroller.getToken)

export default csrfRouter;