const jwt = require("jsonwebtoken");

function extractToken(req) {
  const cookieName = process.env.AUTH_COOKIE || "auth-token";

  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }

  const rawCookies = req.headers.cookie;
  if (rawCookies) {
    const cookiePairs = rawCookies.split(";");
    for (const pair of cookiePairs) {
      const idx = pair.indexOf("=");
      if (idx === -1) continue;
      const name = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      if (name === cookieName && val) {
        return decodeURIComponent(val);
      }
    }
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  return null;
}

function authMiddleware(req, res, next) {
  try {
    const authToken = extractToken(req);

    if (!authToken) {
      req.userId = null;
      return next();
    }

    const payload = jwt.verify(authToken, process.env.JWT_SECRET);
    req.userId = payload.userId || null;
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    req.userId = null;
  }

  next();
}

function requireAuth(req, res, next) {
  authMiddleware(req, res, () => {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated - please log in",
        error: "Not authenticated - please log in",
      });
    }
    return next();
  });
}

module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.requireAuth = requireAuth;
module.exports.extractToken = extractToken;
