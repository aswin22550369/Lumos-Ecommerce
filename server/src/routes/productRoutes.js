
import { Router } from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { uploadProductImage } from "../controllers/productImageController.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.get("/", getProducts);

// Protected image upload route
router.post(
  "/upload-image",
  protect,
  authorize("admin", "salesperson"),
  upload.single("image"),
  uploadProductImage
);

router.get("/:id", getProductById);

// Admin and Sales Person routes
router.post(
  "/",
  protect,
  authorize("admin", "salesperson"),
  createProduct
);

router.put(
  "/:id",
  protect,
  authorize("admin", "salesperson"),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  authorize("admin", "salesperson"),
  deleteProduct
);

export default router;
