const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
};

const signToken = (userId) =>
  jwt.sign({ sub: userId.toString() }, getJwtSecret(), { expiresIn: "1d" });

const verifyToken = (token) => jwt.verify(token, getJwtSecret());

module.exports = {
  getJwtSecret,
  signToken,
  verifyToken,
};
