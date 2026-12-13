
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getAllEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../controllers/event.controller");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const {
  createBooking,
  addSeats,
} = require("../controllers/booking.controller");

// Admin routes
router.post("/", protect, admin, createEvent);
router.put("/:id", protect, admin, updateEvent);
router.delete("/:id", protect, admin, deleteEvent);
router.post("/:id/book", protect, createBooking);
router.post("/:id/add-seats", protect, admin, addSeats);

// Public event routes
router.get("/search", searchEvents);
router.get("/", getAllEvents);
router.get("/:id", getEventById);

module.exports = router;
