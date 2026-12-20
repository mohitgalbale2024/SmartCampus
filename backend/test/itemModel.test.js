const assert = require("node:assert/strict");
const { test } = require("node:test");
const mongoose = require("mongoose");
const Item = require("../models/Item");

const validItem = {
  title: "Blue notebook",
  description: "A blue notebook left in the library.",
  category: "Stationery",
  itemType: "lost",
  location: "Main library",
  dateLostOrFound: new Date("2026-12-01T00:00:00.000Z"),
  reportedBy: new mongoose.Types.ObjectId(),
};

test("requires a reporter and defaults a valid item to active", async () => {
  const item = new Item(validItem);

  await assert.doesNotReject(item.validate());
  assert.equal(item.status, "active");
  assert.equal(item.reportedBy.toString(), validItem.reportedBy.toString());
});

test("rejects unsupported item types and statuses", async () => {
  const item = new Item({
    ...validItem,
    itemType: "missing",
    status: "archived",
  });
  let validationError;

  await assert.rejects(item.validate(), (error) => {
    validationError = error;
    return true;
  });
  assert.ok(validationError.errors.itemType);
  assert.ok(validationError.errors.status);
});

test("rejects an item without its authenticated reporter reference", async () => {
  const item = new Item({ ...validItem, reportedBy: undefined });
  let validationError;

  await assert.rejects(item.validate(), (error) => {
    validationError = error;
    return true;
  });
  assert.ok(validationError.errors.reportedBy);
});
