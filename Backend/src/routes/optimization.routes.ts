
import { Router } from "express";

import {
  calculateBaseline,
} from "../controllers/optimization.controller.js";

const router = Router();

router.post("/baseline", calculateBaseline);

export default router;
