
const Event = require("../models/Event");

// CREATE EVENT (Admin only)
const createEvent = async (req, res) => {
  try {
    const {
      eventCode,
      name,
      venue,
      category,
      date,
      ticketPrice,
      seatsAvailable,
    } = req.body;

    const event = await Event.create({
      eventCode,
      name,
      venue,
      category,
      date,
      ticketPrice,
      seatsAvailable,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Event code already exists",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL UPCOMING EVENTS
const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({
      date: { $gte: new Date() },
    }).sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// SEARCH EVENTS
const searchEvents = async (req, res) => {
  try {
    const {
      name,
      venue,
      category,
      startDate,
      endDate,
      minPrice,
      maxPrice,
    } = req.query;

    const now = new Date();

    const filter = {
      date: { $gte: now },
    };

    // Search by event name
    if (name) {
      filter.name = { $regex: name, $options: "i" };
    }

    // Search by venue
    if (venue) {
      filter.venue = { $regex: venue, $options: "i" };
    }

    // Search by category
    if (category) {
      const validCategories = [
        "concert",
        "conference",
        "sports",
        "theatre",
      ];

      if (!validCategories.includes(category.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: "Invalid event category",
        });
      }

      filter.category = category.toLowerCase();
    }

    // Date range validation
    if (startDate) {
      const parsedStartDate = new Date(startDate);

      if (Number.isNaN(parsedStartDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid start date",
        });
      }

      if (parsedStartDate > now) {
        filter.date.$gte = parsedStartDate;
      }
    }

    if (endDate) {
      const parsedEndDate = new Date(endDate);

      if (Number.isNaN(parsedEndDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid end date",
        });
      }

      filter.date.$lte = parsedEndDate;
    }

    // Check date range
    if (
      filter.date.$lte &&
      filter.date.$gte > filter.date.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range",
      });
    }

    // Price range validation
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.ticketPrice = {};

      if (minPrice !== undefined) {
        filter.ticketPrice.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.ticketPrice.$lte = Number(maxPrice);
      }

      if (
        Object.values(filter.ticketPrice).some(
          (value) => !Number.isFinite(value) || value < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid price range",
        });
      }

      if (
        filter.ticketPrice.$gte !== undefined &&
        filter.ticketPrice.$lte !== undefined &&
        filter.ticketPrice.$gte > filter.ticketPrice.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum price cannot exceed maximum price",
        });
      }
    }

    const events = await Event.find(filter).sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET SINGLE EVENT
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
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
      message: "Internal server error",
    });
  }
};

// UPDATE EVENT (Admin only)
const updateEvent = async (req, res) => {
  try {
    const allowedFields = [
      "eventCode",
      "name",
      "venue",
      "category",
      "date",
      "ticketPrice",
      "seatsAvailable",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Event code already exists",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE EVENT (Admin only)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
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
      message: "Internal server error",
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
