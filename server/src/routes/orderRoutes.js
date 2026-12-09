
import { Router } from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";

import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = Router();

// All order routes require authentication
router.use(protect);

// Razorpay payment routes
router.post("/razorpay/create", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPayment);

// Customer routes
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);

// Admin and Sales Person routes
router.get(
  "/",
  authorize("admin", "salesperson"),
  getAllOrders
);

router.put(
  "/:id/status",
  authorize("admin", "salesperson"),
  updateOrderStatus
);

// Individual order details
router.get("/:id", getOrderById);

export default router;
