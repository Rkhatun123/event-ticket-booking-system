import "../styles/Dashboard.css";
import { useEffect, useState } from "react";
import { getEvents, searchEvents } from "../services/eventService";
import { bookTickets } from "../services/bookingService";


function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ticketCounts, setTicketCounts] = useState({});
  const [filters, setFilters] = useState({
    name: "",
    venue: "",
    category: "",
    startDate: "",
    endDate: "",
    minPrice: "",
    maxPrice: "",
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getEvents();
      setEvents(data.events || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load events"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(
          ([, value]) => value !== ""
        )
      );

      const data = await searchEvents(activeFilters);
      setEvents(data.events || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Search failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters({
      name: "",
      venue: "",
      category: "",
      startDate: "",
      endDate: "",
      minPrice: "",
      maxPrice: "",
    });

    fetchEvents();
  };

  const handleBooking = async (eventId) => {
    const tickets = Number(ticketCounts[eventId] || 1);

    if (!Number.isInteger(tickets) || tickets < 1) {
      alert("Please enter a valid ticket quantity.");
      return;
    }

    try {
      await bookTickets(eventId, tickets);

      alert("Tickets booked successfully!");

      await fetchEvents();
    } catch (err) {
      alert(
        err.response?.data?.message || "Booking failed"
      );
    }
  };

  return (
    <div className="dashboard">
      <h1>Upcoming Events</h1>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          name="name"
          placeholder="Search event name"
          value={filters.name}
          onChange={handleFilterChange}
        />

        <input
          type="text"
          name="venue"
          placeholder="Search venue"
          value={filters.venue}
          onChange={handleFilterChange}
        />

        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>

        <input
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleFilterChange}
        />

        <input
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleFilterChange}
        />

        <input
          type="number"
          name="minPrice"
          placeholder="Minimum price"
          min="0"
          value={filters.minPrice}
          onChange={handleFilterChange}
        />

        <input
          type="number"
          name="maxPrice"
          placeholder="Maximum price"
          min="0"
          value={filters.maxPrice}
          onChange={handleFilterChange}
        />

        <button type="submit">Search</button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </form>

      {loading && <h2>Loading events...</h2>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          {events.length === 0 ? (
            <p>No upcoming events available.</p>
          ) : (
            <div className="event-list">
              {events.map((event) => (
                <div className="event-card" key={event._id}>
                  <h2>{event.name}</h2>

                  <p>Venue: {event.venue}</p>
                  <p>Category: {event.category}</p>

                  <p>
                    Date:{" "}
                    {new Date(event.date).toLocaleDateString()}
                  </p>

                  <p>Price: ₹{event.ticketPrice}</p>

                  <p>
                    Available seats: {event.seatsAvailable}
                  </p>

                  <label>
                    Number of tickets:
                  </label>

                  <input
                    type="number"
                    min="1"
                    max={event.seatsAvailable}
                    value={ticketCounts[event._id] || 1}
                    onChange={(e) =>
                      setTicketCounts({
                        ...ticketCounts,
                        [event._id]: e.target.value,
                      })
                    }
                  />

                  <button
                    type="button"
                    disabled={event.seatsAvailable < 1}
                    onClick={() => handleBooking(event._id)}
                  >
                    {event.seatsAvailable < 1
                      ? "Sold Out"
                      : "Book Tickets"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Dashboard;
