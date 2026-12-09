
import Product from "../models/Product.js";

// Create product
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, images } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        status: "error",
        message: "Please provide all required product details",
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock: stock ?? 0,
      images: images ?? [],
      createdBy: req.user._id,
    });

    res.status(201).json({
      status: "success",
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get all products with search, filtering and sorting
export const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    if (category) {
      filter.category = category;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_low: { price: 1 },
      price_high: { price: -1 },
      name: { name: 1 },
    };

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("createdBy", "name email role")
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),

      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      status: "success",
      total,
      page: currentPage,
      pages: Math.ceil(total / pageSize),
      products,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get single product
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("createdBy", "name email role");

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    res.status(200).json({
      status: "success",
      product,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: "Invalid product ID",
    });
  }
};

// Update product

// Update product
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    // Salespersons can only update their own products
    if (
      req.user.role === "salesperson" &&
      product.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        status: "error",
        message: "You can only update your own products",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "price",
      "category",
      "stock",
      "images",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    await product.save();

    res.status(200).json({
      status: "success",
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};


// Delete product

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    // Salespersons can only delete their own products
    if (
      req.user.role === "salesperson" &&
      product.createdBy?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        status: "error",
        message: "You can only delete your own products",
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: "success",
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};
