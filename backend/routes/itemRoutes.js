const express = require("express");
const { body } = require("express-validator");
const authMiddleware = require("../middleware/authMiddleware");
const uploadItemImage = require("../middleware/uploadMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  createItem,
  getActiveItems,
  getItemById,
  getMyItems,
} = require("../controllers/itemController");

const router = express.Router();

const itemValidation = [
  body("title")
    .isString()
    .withMessage("Title is required.")
    .trim()
    .notEmpty()
    .withMessage("Title is required.")
    .isLength({ max: 120 })
    .withMessage("Title must be 120 characters or fewer."),
  body("description")
    .isString()
    .withMessage("Description is required.")
    .trim()
    .notEmpty()
    .withMessage("Description is required.")
    .isLength({ max: 2000 })
    .withMessage("Description must be 2000 characters or fewer."),
  body("category")
    .isString()
    .withMessage("Category is required.")
    .trim()
    .notEmpty()
    .withMessage("Category is required.")
    .isLength({ max: 80 })
    .withMessage("Category must be 80 characters or fewer."),
  body("itemType")
    .isIn(["lost", "found"])
    .withMessage("Item type must be lost or found."),
  body("location")
    .isString()
    .withMessage("Location is required.")
    .trim()
    .notEmpty()
    .withMessage("Location is required.")
    .isLength({ max: 200 })
    .withMessage("Location must be 200 characters or fewer."),
  body("dateLostOrFound")
    .isISO8601({ strict: true })
    .withMessage("A valid item date is required.")
    .toDate(),
];

const optionalAuth = (req, res, next) => {
  if (!req.get("authorization")) {
    return next();
  }
  return authMiddleware(req, res, next);
};

router.get("/", getActiveItems);
router.get("/mine", authMiddleware, getMyItems);
router.get("/:id", optionalAuth, getItemById);
router.post(
  "/",
  authMiddleware,
  uploadItemImage,
  itemValidation,
  validateRequest,
  createItem
);

module.exports = router;
