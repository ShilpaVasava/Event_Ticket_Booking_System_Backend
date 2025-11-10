const express = require("express");

const {
  createEvent,
  listEvents,
  checkAvailability,
  purchaseTickets,
} = require("../controllers/eventController");

const router = express.Router();

router.post("/", createEvent);
router.get("/", listEvents);
router.get("/:id/availability", checkAvailability);
router.post("/:id/purchase", purchaseTickets);

module.exports = router;
