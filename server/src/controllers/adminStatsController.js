
import Order from "../models/Order.js";
import User from "../models/User.js";

// Get sales dashboard statistics (Admin only)
export const getSalesStats = async (req, res) => {
  try {
    const [
      totalOrders,
      paidOrders,
      pendingOrders,
      deliveredOrders,
      totalCustomers,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ paymentStatus: "paid" }),
      Order.countDocuments({ orderStatus: "pending" }),
      Order.countDocuments({ orderStatus: "delivered" }),
      User.countDocuments({ role: "user" }),
    ]);

    const revenueResult = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    res.status(200).json({
      status: "success",
      stats: {
        totalOrders,
        totalRevenue,
        totalCustomers,
        pendingOrders,
        deliveredOrders,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
