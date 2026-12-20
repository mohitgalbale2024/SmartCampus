const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");

const controllerPath = require.resolve("../controllers/authController");
require.cache[controllerPath] = {
  id: controllerPath,
  filename: controllerPath,
  loaded: true,
  exports: {
    register: (req, res) => res.status(201).json({ success: true }),
    login: (req, res) => res.status(200).json({ success: true }),
  },
};

const authRoutes = require("../routes/authRoutes");
const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.use("/api/auth", authRoutes);

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

const submit = async (path, body, ip) => {
  const headers = { "Content-Type": "application/json" };
  if (ip) {
    headers["X-Forwarded-For"] = ip;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
};

const validCredentials = (email = "throttle@example.com") => ({
  email,
  password: "valid-password",
});

test("registration accepts passwords within bcrypt's UTF-8 byte limit", async () => {
  const asciiBoundary = await submit("/api/auth/register", {
    name: "Test User",
    email: "ascii@example.com",
    password: "a".repeat(72),
  });
  const multibyteBoundary = await submit("/api/auth/register", {
    name: "Test User",
    email: "multibyte@example.com",
    password: `${"a".repeat(70)}é`,
  });

  assert.equal(asciiBoundary.status, 201);
  assert.equal(multibyteBoundary.status, 201);
});

test("registration rejects passwords exceeding 72 UTF-8 bytes", async () => {
  const asciiOverflow = await submit("/api/auth/register", {
    name: "Test User",
    email: "overflow@example.com",
    password: "a".repeat(73),
  });
  const multibyteOverflow = await submit("/api/auth/register", {
    name: "Test User",
    email: "unicode-overflow@example.com",
    password: `${"a".repeat(71)}é`,
  });

  assert.equal(asciiOverflow.status, 400);
  assert.equal(multibyteOverflow.status, 400);
  assert.equal(
    asciiOverflow.body.errors.some((error) => error.field === "password"),
    true
  );
  assert.equal(
    multibyteOverflow.body.errors.some((error) => error.field === "password"),
    true
  );
});

test("login validation preserves compatibility with existing long passwords", async () => {
  const result = await submit("/api/auth/login", {
    email: "legacy@example.com",
    password: "a".repeat(73),
  });

  assert.equal(result.status, 200);
});

test("login allows ten requests per IP, then returns a safe 429 response", async () => {
  const ip = "192.0.2.10";
  let result;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    result = await submit("/api/auth/login", validCredentials(), ip);
  }
  const limited = await submit("/api/auth/login", validCredentials(), ip);

  assert.equal(result.status, 200);
  assert.equal(limited.status, 429);
  assert.deepEqual(limited.body, {
    success: false,
    message: "Too many attempts. Please try again later.",
  });
});

test("registration allows five requests per IP, then returns a safe 429 response", async () => {
  const ip = "192.0.2.11";
  let result;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    result = await submit(
      "/api/auth/register",
      {
        name: "Test User",
        ...validCredentials(),
      },
      ip
    );
  }
  const limited = await submit(
    "/api/auth/register",
    {
      name: "Test User",
      ...validCredentials(),
    },
    ip
  );

  assert.equal(result.status, 201);
  assert.equal(limited.status, 429);
  assert.deepEqual(limited.body, {
    success: false,
    message: "Too many attempts. Please try again later.",
  });
});
