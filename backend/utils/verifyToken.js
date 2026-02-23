/**
 * Legacy token verification utilities.
 * New code should use middleware/auth.js instead.
 */
import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.accessToken || (req.headers.authorization?.split(" ")[1]);
  if (!token) {
    return res.status(401).json({ success: false, message: "You're not authorized" });
  }
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET_KEY;
  jwt.verify(token, secret, (err, user) => {
    if (err) {
      return res.status(401).json({ success: false, message: "Token is invalid or expired" });
    }
    req.user = user;
    next();
  });
};

export const verifyUser = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user?.id === req.params.id || req.user?.role === "admin") {
      next();
    } else {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
  });
};

export const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user?.role === "admin") {
      next();
    } else {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
  });
};