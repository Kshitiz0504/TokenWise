
import { Router } from "express";

import {
  getModels,
  getModel,
} from "../controllers/model.controller.js";

const router = Router();

router.get("/", getModels);

router.get("/:id", getModel);

export default router;
