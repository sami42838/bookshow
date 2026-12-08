const test = require("node:test");
const assert = require("node:assert/strict");
const {
  authMiddleware,
  requireAuth,
  extractToken,
} = require("../src/middlewares/auth.middleware");

test("extractToken matches exact cookie name and avoids substring collisions", () => {
  process.env.AUTH_COOKIE = "auth-token";
  const req = {
    headers: {
      cookie: "other-auth-token=wrong; auth-token=expected_jwt_123",
    },
  };
  assert.equal(extractToken(req), "expected_jwt_123");
});

test("extractToken falls back to Authorization Bearer header", () => {
  const req = {
    headers: {
      authorization: "Bearer bearer_token_xyz",
    },
  };
  assert.equal(extractToken(req), "bearer_token_xyz");
});

test("requireAuth returns 401 when unauthenticated", () => {
  let statusCode = null;
  let body = null;
  let nextCalled = false;

  const req = { headers: {}, cookies: {} };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 401);
  assert.equal(body.success, false);
});

test("authMiddleware sets req.userId to null when no cookie is present", () => {
  let nextCalled = false;
  const req = { headers: {} };
  authMiddleware(req, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.userId, null);
});
