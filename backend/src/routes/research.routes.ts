import { Router } from "express";

import { handleResearchRequest } from "../controllers/research.controller.js";

export const researchRouter = Router();

researchRouter.post("/research", handleResearchRequest);