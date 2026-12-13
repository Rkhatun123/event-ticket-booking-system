
import api from "./api";

export const createEvent = async (eventData) => {
  const response = await api.post("/events", eventData);
  return response.data;
};

export const updateEvent = async (eventId, eventData) => {
  const response = await api.put(`/events/${eventId}`, eventData);
  return response.data;
};

export const deleteEvent = async (eventId) => {
  const response = await api.delete(`/events/${eventId}`);
  return response.data;
};

export const addEventSeats = async (eventId, seats) => {
  const response = await api.post(`/events/${eventId}/add-seats`, {
    seats,
  });
  return response.data;
};
