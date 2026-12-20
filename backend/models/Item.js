const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    itemType: {
      type: String,
      required: true,
      enum: ["lost", "found"],
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    dateLostOrFound: {
      type: Date,
      required: true,
    },
    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "claimed", "resolved"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);
