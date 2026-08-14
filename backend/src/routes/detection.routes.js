import { addDetection, getLatestDetection } from "../controllers/detection.controllers.js";
import {Router} from "express";

const router = Router();

router.route("/add").post(addDetection);
router.route("/latest").get(getLatestDetection);

export default router;