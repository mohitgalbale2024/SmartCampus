require("dotenv").config({ quiet: true });

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { randomBytes } = require("node:crypto");
const jwt = require("jsonwebtoken");

const secret = process.env.JWT_SECRET || randomBytes(32).toString("hex");
process.env.JWT_SECRET ||= secret;

const authMiddleware = require("../middleware/authMiddleware");

const userId = "507f1f77bcf86cd799439011";

const invokeMiddleware = (authorization) => {
  const req = {
    get: (header) =>
      header.toLowerCase() === "authorization" ? authorization : undefined,
  };
  const response = {
    statusCode: undefined,
    body: undefined,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;

  authMiddleware(req, response, () => {
    nextCalled = true;
  });

  return { req, response, nextCalled };
};

test("rejects a request without an Authorization header", () => {
  const { response, nextCalled } = invokeMiddleware(undefined);

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.success, false);
  assert.equal(nextCalled, false);
});

test("rejects a malformed Bearer header", () => {
  const { response, nextCalled } = invokeMiddleware("Bearer");

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.success, false);
  assert.equal(nextCalled, false);
});

test("rejects a JWT signed with a different secret", () => {
  const invalidToken = jwt.sign({ sub: userId }, `${secret}-invalid`);
  const { response, nextCalled } = invokeMiddleware(`Bearer ${invalidToken}`);

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.success, false);
  assert.equal(nextCalled, false);
});

test("rejects an expired JWT", () => {
  const expiredToken = jwt.sign({ sub: userId }, secret, { expiresIn: -1 });
  const { response, nextCalled } = invokeMiddleware(`Bearer ${expiredToken}`);

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.success, false);
  assert.equal(nextCalled, false);
});

test("accepts a valid JWT and attaches its subject to req.user", () => {
  const validToken = jwt.sign({ sub: userId }, secret, { expiresIn: "1m" });
  const { req, response, nextCalled } = invokeMiddleware(`Bearer ${validToken}`);

  assert.equal(response.statusCode, undefined);
  assert.equal(nextCalled, true);
  assert.deepEqual(req.user, { id: userId });
});
