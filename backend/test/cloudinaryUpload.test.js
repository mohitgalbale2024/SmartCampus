const assert = require("node:assert/strict");
const { test } = require("node:test");
const { uploadImage } = require("../utils/cloudinaryUpload");

test("rejects an image whose content does not match an allowed image signature", async () => {
  await assert.rejects(
    uploadImage(Buffer.from("not an image"), "image/png"),
    (error) => error.statusCode === 400
  );
});
