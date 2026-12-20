const mongoose = require("mongoose");
const Item = require("../models/Item");
const { uploadImage, deleteImage } = require("../utils/cloudinaryUpload");

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const serializeItem = (item) => {
  const reporter = item.reportedBy;
  const reporterId = reporter?._id
    ? reporter._id.toString()
    : reporter?.toString();

  return {
    id: item._id.toString(),
    title: item.title,
    description: item.description,
    category: item.category,
    itemType: item.itemType,
    location: item.location,
    dateLostOrFound: item.dateLostOrFound,
    imageUrl: item.imageUrl,
    reportedBy: reporter?.name
      ? { id: reporterId, name: reporter.name }
      : { id: reporterId },
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

const getActiveItems = async (req, res) => {
  const items = await Item.find({ status: "active" })
    .sort({ dateLostOrFound: -1, createdAt: -1 })
    .populate("reportedBy", "name");

  res.status(200).json({
    success: true,
    message: "Active items retrieved successfully.",
    data: { items: items.map(serializeItem) },
  });
};

const getItemById = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw createHttpError("Invalid item ID.", 400);
  }

  const item = await Item.findById(req.params.id).populate("reportedBy", "name");
  if (!item) {
    throw createHttpError("Item not found.", 404);
  }

  const reporter = item.reportedBy;
  const reporterId = reporter?._id
    ? reporter._id.toString()
    : reporter?.toString();
  const isOwner = req.user?.id === reporterId;
  if (item.status !== "active" && !isOwner) {
    throw createHttpError("Item not found.", 404);
  }

  res.status(200).json({
    success: true,
    message: "Item retrieved successfully.",
    data: { item: serializeItem(item) },
  });
};

const getMyItems = async (req, res) => {
  const items = await Item.find({ reportedBy: req.user.id })
    .sort({ createdAt: -1 })
    .populate("reportedBy", "name");

  res.status(200).json({
    success: true,
    message: "Your reported items retrieved successfully.",
    data: { items: items.map(serializeItem) },
  });
};

const createItem = async (req, res) => {
  let uploadedImage;

  try {
    if (req.file) {
      uploadedImage = await uploadImage(req.file.buffer, req.file.mimetype);
    }

    const item = await Item.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      itemType: req.body.itemType,
      location: req.body.location,
      dateLostOrFound: req.body.dateLostOrFound,
      imageUrl: uploadedImage?.imageUrl || "",
      reportedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Item reported successfully.",
      data: { item: serializeItem(item) },
    });
  } catch (error) {
    if (uploadedImage?.publicId) {
      await deleteImage(uploadedImage.publicId);
    }

    throw error;
  }
};

module.exports = {
  createItem,
  getActiveItems,
  getItemById,
  getMyItems,
};
