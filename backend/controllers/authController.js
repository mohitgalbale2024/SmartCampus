const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { getJwtSecret, signToken } = require("../utils/jwt");

const toPublicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

const register = async (req, res) => {
  getJwtSecret();

  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: toPublicUser(user),
        token: signToken(user._id),
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    throw error;
  }
};

const login = async (req, res) => {
  getJwtSecret();

  const { email, password } = req.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password"
  );

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: toPublicUser(user),
      token: signToken(user._id),
    },
  });
};

module.exports = {
  register,
  login,
};
