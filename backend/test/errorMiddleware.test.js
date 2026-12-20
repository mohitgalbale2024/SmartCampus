const assert = require("node:assert/strict");
const { test } = require("node:test");
const { notFoundHandler } = require("../middleware/errorMiddleware");

test("unknown API routes do not echo query parameters", () => {
  const marker = "sensitive-query-marker";
  const req = { originalUrl: `/api/missing?token=${marker}` };
  const res = {
    statusCode: undefined,
    body: undefined,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
    },
  };

  notFoundHandler(req, res);

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.message, "API route not found");
  assert.equal(JSON.stringify(res.body).includes(marker), false);
});
