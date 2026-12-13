
import { useEffect, useState } from "react";
import { getMyBookings, cancelBooking } from "../services/bookingService";
import "../styles/MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      await cancelBooking(bookingId);
      alert("Booking cancelled successfully!");
      await fetchBookings();
    } catch (err) {
      alert(
        err.response?.data?.message || "Booking cancellation failed."
      );
    }
  };

  return (
    <div className="my-bookings">
      <h1>My Bookings</h1>
      <p className="booking-subtitle">
        Manage your event tickets and bookings.
      </p>

      {loading && <p>Loading your bookings...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty-bookings">
          <h2>No bookings yet</h2>
          <p>Your booked events will appear here.</p>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="booking-list">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <div className="booking-header">
                <h2>{booking.event?.name || "Event unavailable"}</h2>

                <span className={`booking-status ${booking.status}`}>
                  {booking.status}
                </span>
              </div>

              <p>
                <strong>Venue:</strong>{" "}
                {booking.event?.venue || "N/A"}
              </p>

              <p>
                <strong>Event Date:</strong>{" "}
                {booking.event?.date
                  ? new Date(booking.event.date).toLocaleDateString()
                  : "N/A"}
              </p>

              <p>
                <strong>Tickets:</strong> {booking.numberOfTickets}
              </p>

              <p>
                <strong>Total Price:</strong> ₹{booking.totalPrice}
              </p>

              <p>
                <strong>Booked On:</strong>{" "}
                {new Date(booking.createdAt).toLocaleDateString()}
              </p>

              {booking.status === "confirmed" && (
                <button
                  className="cancel-booking-btn"
                  onClick={() => handleCancel(booking._id)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
