const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { randomBytes } = require("node:crypto");
const express = require("express");
const jwt = require("jsonwebtoken");
const Item = require("../models/Item");
const itemRoutes = require("../routes/itemRoutes");
const { errorHandler } = require("../middleware/errorMiddleware");

const jwtSecret = randomBytes(32).toString("hex");
process.env.JWT_SECRET = jwtSecret;

const app = express();
app.use(express.json());
app.use("/api/items", itemRoutes);
app.use(errorHandler);

let server;
let baseUrl;
const ownerId = "507f1f77bcf86cd799439011";
const itemId = "507f1f77bcf86cd799439012";
const ownerToken = jwt.sign({ sub: ownerId }, jwtSecret, { expiresIn: "1m" });

const makeItem = (status, reporterId = ownerId) => ({
  _id: itemId,
  title: "Blue notebook",
  description: "A notebook left in the library.",
  category: "Stationery",
  itemType: "lost",
  location: "Main library",
  dateLostOrFound: new Date("2026-12-01T00:00:00.000Z"),
  imageUrl: "",
  reportedBy: { _id: reporterId, name: "Reporter" },
  status,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-01T00:00:00.000Z"),
});

const withItemQuery = async (item, action) => {
  const originalFindById = Item.findById;
  Item.findById = () => ({
    populate: async () => item,
  });
  try {
    return await action();
  } finally {
    Item.findById = originalFindById;
  }
};

const getItem = async (token) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await fetch(`${baseUrl}/api/items/${itemId}`, { headers });
  return { status: response.status, body: await response.json() };
};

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

test("requires authentication to create an item report", async () => {
  const response = await fetch(`${baseUrl}/api/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("requires authentication to retrieve the current user's reports", async () => {
  const response = await fetch(`${baseUrl}/api/items/mine`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("public item details remain available for active reports", async () => {
  const result = await withItemQuery(makeItem("active"), () => getItem());

  assert.equal(result.status, 200);
  assert.equal(result.body.data.item.status, "active");
});

test("public item details hide claimed and resolved reports", async () => {
  for (const status of ["claimed", "resolved"]) {
    const result = await withItemQuery(makeItem(status), () => getItem());

    assert.equal(result.status, 404);
    assert.equal(result.body.message, "Item not found.");
  }
});

test("authenticated owners can view their own claimed and resolved reports", async () => {
  for (const status of ["claimed", "resolved"]) {
    const result = await withItemQuery(makeItem(status), () =>
      getItem(ownerToken)
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.data.item.status, status);
  }
});

test("My Reports remains available to authenticated owners", async () => {
  const item = makeItem("claimed");
  const originalFind = Item.find;
  Item.find = () => ({
    sort: () => ({
      populate: async () => [item],
    }),
  });

  try {
    const response = await fetch(`${baseUrl}/api/items/mine`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.data.items.length, 1);
    assert.equal(body.data.items[0].status, "claimed");
  } finally {
    Item.find = originalFind;
  }
});
