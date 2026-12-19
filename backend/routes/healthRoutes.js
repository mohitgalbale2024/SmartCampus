const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    applicationName: "SmartCampus - Lost & Found Management Platform",
    status: "running",
  });
});

module.exports = router;
