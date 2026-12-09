export const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Lumos E-Commerce backend is running",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
};
