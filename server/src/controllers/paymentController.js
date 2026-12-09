
import crypto from "crypto";
import razorpay from "../config/razorpay.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Create a Razorpay payment order
export const createRazorpayOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;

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
          message: "A product in your cart is unavailable",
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

    // Razorpay expects the amount in paise
    const amountInPaise = Math.round(totalAmount * 100);

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `lumos_${Date.now()}`,
    });

    // Save a pending order in MongoDB
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
      paymentMethod: "razorpay",
      paymentStatus: "pending",
      razorpayOrderId: razorpayOrder.id,
    });

    return res.status(201).json({
      status: "success",
      message: "Razorpay order created successfully",
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrder,
      orderId: order._id,
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to create payment order",
    });
  }
};

// Verify Razorpay payment signature
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        status: "error",
        message: "Missing payment verification details",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        status: "error",
        message: "Payment order mismatch",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        status: "success",
        message: "Payment already verified",
        order,
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid payment signature",
      });
    }

   // Fetch payment details directly from Razorpay
const payment = await razorpay.payments.fetch(razorpay_payment_id);

// Confirm that the payment belongs to this Razorpay order
if (
  payment.order_id !== razorpay_order_id ||
  payment.amount !== Math.round(order.totalAmount * 100) ||
  payment.currency !== "INR" ||
  payment.status !== "captured"
) {
  return res.status(400).json({
    status: "error",
    message: "Payment is not successfully captured or details do not match",
  });
}

// Mark the order as paid
order.paymentStatus = "paid";
order.paymentId = razorpay_payment_id;
order.orderStatus = "confirmed";

    await order.save();

    // Reduce product stock after verified payment
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear the customer's cart
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } }
    );

    return res.status(200).json({
      status: "success",
      message: "Payment verified successfully",
      order,
    });
  } catch (error) {
    console.error("Razorpay verification error:", error);

    return res.status(500).json({
      status: "error",
      message: "Payment verification failed",
    });
  }
};
