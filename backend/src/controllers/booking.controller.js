
const Booking = require("../models/Booking");
const Event = require("../models/Event");

// Book tickets
const createBooking = async (req, res) => {
  try {
    const { tickets } = req.body;
    const eventId = req.params.id;

    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        success: false,
        message: "Tickets must be a whole number greater than 0",
      });
    }

    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (existingEvent.date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot book a past event",
      });
    }

    // Atomically reduce available seats
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        date: { $gt: new Date() },
        seatsAvailable: { $gte: tickets },
      },
      {
        $inc: { seatsAvailable: -tickets },
      },
      { returnDocument: "after" }
    );

    if (!event) {
      return res.status(400).json({
        success: false,
        message: "Insufficient seats available",
      });
    }

    try {
      const booking = await Booking.create({
        user: req.user._id,
        event: event._id,
        numberOfTickets: tickets,
        totalPrice: event.ticketPrice * tickets,
      });

      return res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        booking,
      });
    } catch (error) {
      await Event.findByIdAndUpdate(eventId, {
        $inc: { seatsAvailable: tickets },
      });
      throw error;
    }
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in user's bookings
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
    }).populate("event");

    return res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another user's booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    const event = await Event.findById(booking.event);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (event.date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel booking after event has started",
      });
    }

    // Prevent multiple cancellations
    const cancelledBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        user: req.user._id,
        status: "confirmed",
      },
      {
        $set: { status: "cancelled" },
      },
      { returnDocument: "after" }
    );

    if (!cancelledBooking) {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    // Restore seats
    await Event.findByIdAndUpdate(event._id, {
      $inc: { seatsAvailable: booking.numberOfTickets },
    });

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking: cancelledBooking,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid booking or event ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin adds seats to an event
const addSeats = async (req, res) => {
  try {
    const { seats } = req.body;

    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({
        success: false,
        message: "Seats must be a whole number greater than 0",
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $inc: { seatsAvailable: seats } },
      { returnDocument: "after", runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seats added successfully",
      event,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  addSeats,
};
