const express = require("express");
const eventRoutes = require("./eventRoutes");

const router = express.Router();

router.use("/events", eventRoutes);

module.exports = router;
