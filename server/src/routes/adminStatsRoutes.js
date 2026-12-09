
import { Router } from "express";
import { getSalesStats } from "../controllers/adminStatsController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("admin"));

router.get("/", getSalesStats);

export default router;
