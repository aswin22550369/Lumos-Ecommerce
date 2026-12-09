
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

// Place order using the logged-in user's cart
export const createOrder = async (req, res) => {
  try {
    const {
      shippingAddress,
      paymentMethod = "razorpay",
    } = req.body;

    const requiredFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "postalCode",
    ];

    if (
      !shippingAddress ||
      requiredFields.some((field) => !shippingAddress[field])
    ) {
      return res.status(400).json({
        status: "error",
        message: "Please provide a complete shipping address",
      });
    }

    if (!["razorpay", "cod"].includes(paymentMethod)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid payment method",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Your cart is empty",
      });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(400).json({
          status: "error",
          message: "A product in your cart is no longer available",
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          status: "error",
          message: `Insufficient stock for ${product.name}`,
        });
      }

      totalAmount += product.price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0]?.url || "",
        quantity: item.quantity,
        price: product.price,
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
      paymentMethod,
    });

    res.status(201).json({
      status: "success",
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get orders belonging to the logged-in customer
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


// Get all orders (Admin and Sales Person)
export const getAllOrders = async (req, res) => {
  try {
    let filter = {};

    // Salespeople can only see orders containing their products
    if (req.user.role === "salesperson") {
      const Product = (await import("../models/Product.js")).default;

      const myProducts = await Product.find({
        createdBy: req.user._id,
      }).select("_id");

      const myProductIds = myProducts.map((product) => product._id);

      filter = {
        "items.product": { $in: myProductIds },
      };
    }

    const orders = await Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


// Get individual order
export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(req.params.id)
      .populate("user", "name email");

    if (!order) {
      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    const isStaff = ["admin", "salesperson"].includes(req.user.role);
    const isOwner = order.user._id.toString() === req.user._id.toString();

    if (!isStaff && !isOwner) {
      return res.status(403).json({
        status: "error",
        message: "You cannot access this order",
      });
    }

    res.status(200).json({
      status: "success",
      order,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


// Update order fulfillment status (Admin and Sales Person)
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    // Salespeople can only update orders containing their products
    if (req.user.role === "salesperson") {
      const Product = (await import("../models/Product.js")).default;

      const myProducts = await Product.find({
        createdBy: req.user._id,
      }).select("_id");

      const myProductIds = myProducts.map((product) =>
        product._id.toString()
      );

      const hasOwnProduct = order.items.some((item) =>
        myProductIds.includes(item.product?.toString())
      );

      if (!hasOwnProduct) {
        return res.status(403).json({
          status: "error",
          message: "You can only update orders containing your products",
        });
      }
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.status(200).json({
      status: "success",
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

