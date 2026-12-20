const getCloudinary = require("../config/cloudinary");

const isSupportedImage = (buffer, mimeType) => {
  if (!Buffer.isBuffer(buffer)) {
    return false;
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        )
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }

  return false;
};

const uploadImage = (buffer, mimeType) => {
  if (!isSupportedImage(buffer, mimeType)) {
    const error = new Error("Uploaded file is not a supported image.");
    error.statusCode = 400;
    return Promise.reject(error);
  }

  return new Promise((resolve, reject) => {
    let uploadStream;

    try {
      const cloudinary = getCloudinary();
      uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "smartcampus/items",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result?.secure_url || !result?.public_id) {
            const uploadError = new Error("Image upload failed.");
            uploadError.statusCode = 502;
            return reject(uploadError);
          }

          resolve({
            imageUrl: result.secure_url,
            publicId: result.public_id,
          });
        }
      );
    } catch (error) {
      reject(error);
      return;
    }

    uploadStream.end(buffer);
  });
};

const deleteImage = async (publicId) => {
  try {
    await getCloudinary().uploader.destroy(publicId, {
      resource_type: "image",
    });
  } catch {
    console.error("Cloudinary image cleanup failed.");
  }
};

module.exports = {
  uploadImage,
  deleteImage,
};
