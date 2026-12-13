
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  createEvent,
  updateEvent,
  deleteEvent,
  addEventSeats,
} from "../services/adminService";
import "../styles/AdminDashboard.css";

const initialForm = {
  eventCode: "",
  name: "",
  venue: "",
  category: "concert",
  date: "",
  ticketPrice: "",
  seatsAvailable: "",
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [seatInputs, setSeatInputs] = useState({});

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data.events || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load events");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const eventData = {
      ...form,
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };

    try {
      if (editingId) {
        await updateEvent(editingId, eventData);
        setMessage("Event updated successfully");
      } else {
        await createEvent(eventData);
        setMessage("Event created successfully");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchEvents();
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await deleteEvent(eventId);
      setMessage("Event deleted successfully");
      await fetchEvents();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete event");
    }
  };

  const handleAddSeats = async (eventId) => {
    const seats = Number(seatInputs[eventId]);

    if (!Number.isInteger(seats) || seats < 1) {
      setMessage("Enter a valid number of seats");
      return;
    }

    try {
      await addEventSeats(eventId, seats);
      setSeatInputs({ ...seatInputs, [eventId]: "" });
      setMessage("Seats added successfully");
      await fetchEvents();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to add seats");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <p className="admin-eyebrow">EVENT MANAGEMENT</p>
        <h1>Admin Dashboard</h1>
        <p>Create and manage your events from one place.</p>
      </div>

      <section className="admin-form-card">
        <h2>{editingId ? "Update Event" : "Create New Event"}</h2>

        <form onSubmit={handleSubmit} className="admin-form">
          <input
            name="eventCode"
            placeholder="Event Code"
            value={form.eventCode}
            onChange={handleChange}
            required
          />

          <input
            name="name"
            placeholder="Event Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="venue"
            placeholder="Venue"
            value={form.venue}
            onChange={handleChange}
            required
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>

          <input
            type="datetime-local"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="ticketPrice"
            placeholder="Ticket Price"
            min="0"
            value={form.ticketPrice}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="seatsAvailable"
            placeholder="Available Seats"
            min="0"
            value={form.seatsAvailable}
            onChange={handleChange}
            required
          />

          <div className="admin-form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : editingId
                  ? "Update Event"
                  : "Create Event"}
            </button>

            {editingId && (
              <button type="button" className="cancel-edit-btn" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && <p className="admin-message">{message}</p>}
      </section>

      <section className="admin-events-section">
        <div className="admin-section-heading">
          <h2>Manage Events</h2>
          <span>{events.length} Events</span>
        </div>

        {events.length === 0 ? (
          <p className="admin-empty">No events available. Create your first event.</p>
        ) : (
          <div className="admin-events-list">
            {events.map((event) => (
              <div className="admin-event-card" key={event._id}>
                <div className="admin-event-info">
                  <span className="admin-category">{event.category}</span>
                  <h3>{event.name}</h3>
                  <p>{event.venue}</p>
                  <p>{new Date(event.date).toLocaleString()}</p>
                  <p>Price: ₹{event.ticketPrice}</p>
                  <p>Available seats: {event.seatsAvailable}</p>
                </div>

                <div className="admin-event-actions">
                  <button onClick={() => handleEdit(event)}>Edit</button>
                  <button
                    className="delete-event-btn"
                    onClick={() => handleDelete(event._id)}
                  >
                    Delete
                  </button>

                  <div className="add-seats-control">
                    <input
                      type="number"
                      min="1"
                      placeholder="Seats"
                      value={seatInputs[event._id] || ""}
                      onChange={(e) =>
                        setSeatInputs({
                          ...seatInputs,
                          [event._id]: e.target.value,
                        })
                      }
                    />
                    <button onClick={() => handleAddSeats(event._id)}>
                      Add Seats
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
