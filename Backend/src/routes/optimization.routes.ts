
import { Router } from "express";

import {
  optimizeWorkloads,
} from "../controllers/optimization.controller.js";

const router = Router();

router.post("/", optimizeWorkloads);

export default router;
