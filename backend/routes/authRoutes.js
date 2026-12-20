const express = require("express");
const { body } = require("express-validator");
const { rateLimit } = require("express-rate-limit");
const { register, login } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

const createAuthRateLimit = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({
        success: false,
        message: "Too many attempts. Please try again later.",
      }),
  });

const registrationRateLimit = createAuthRateLimit(5);
const loginRateLimit = createAuthRateLimit(10);

const emailValidation = body("email")
  .isEmail()
  .withMessage("A valid email is required")
  .normalizeEmail();

const passwordValidation = body("password")
  .isString()
  .withMessage("Password must be a string")
  .isLength({ min: 8, max: 128 })
  .withMessage("Password must be between 8 and 128 characters");

const registrationPasswordValidation = body("password")
  .custom(
    (password) =>
      typeof password !== "string" || Buffer.byteLength(password, "utf8") <= 72
  )
  .withMessage("Password must be 72 UTF-8 bytes or fewer");

router.post(
  "/register",
  registrationRateLimit,
  [
    body("name")
      .isString()
      .withMessage("Name is required")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ max: 100 })
      .withMessage("Name must be 100 characters or fewer"),
    emailValidation,
    passwordValidation,
    registrationPasswordValidation,
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  loginRateLimit,
  [emailValidation, passwordValidation],
  validateRequest,
  login
);

module.exports = router;
