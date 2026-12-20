const { getJwtSecret, verifyToken } = require("../utils/jwt");

const authMiddleware = (req, res, next) => {
  const authorization = req.get("authorization");
  const [scheme, token] = authorization ? authorization.split(" ") : [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  getJwtSecret();

  let payload;
  try {
    payload = verifyToken(token);

    if (!payload.sub) {
      throw new Error("Invalid token payload");
    }
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }

  req.user = { id: payload.sub };
  next();
};

module.exports = authMiddleware;
