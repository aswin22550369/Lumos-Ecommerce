
import cloudinary from "../config/cloudinary.js";

// Upload product image to Cloudinary
export const uploadProductImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: "error",
        message: "Please select an image to upload",
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "lumos/products",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    res.status(200).json({
      status: "success",
      message: "Image uploaded successfully",
      image: {
        public_id: uploadResult.public_id,
        url: uploadResult.secure_url,
      },
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);

    res.status(500).json({
      status: "error",
      message: "Image upload failed",
    });
  }
};
