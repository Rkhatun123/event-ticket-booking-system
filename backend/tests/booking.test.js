
require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");

const User = require("../src/models/User");
const Event = require("../src/models/Event");
const Booking = require("../src/models/Booking");

describe("Booking API", () => {
  let userToken;
  let adminToken;
  let eventId;

  const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  });

  beforeEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    // Create normal user
    await request(app).post("/api/auth/register").send({
      name: "Normal User",
      email: "user@example.com",
      password: "Password123",
    });

    // Create admin account
    await request(app).post("/api/auth/register").send({
      name: "Admin User",
      email: "admin@example.com",
      password: "Password123",
    });

    // Give admin role directly in test database
    await User.updateOne(
      { email: "admin@example.com" },
      { $set: { role: "admin" } }
    );

    const userLogin = await request(app).post("/api/auth/login").send({
      email: "user@example.com",
      password: "Password123",
    });

    const adminLogin = await request(app).post("/api/auth/login").send({
      email: "admin@example.com",
      password: "Password123",
    });

    userToken = userLogin.body.token;
    adminToken = adminLogin.body.token;

    // Create test event
    const event = await Event.create({
      eventCode: "EVT001",
      name: "Music Concert",
      venue: "Lucknow",
      category: "concert",
      date: futureDate,
      ticketPrice: 500,
      seatsAvailable: 5,
    });

    eventId = event._id;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test("should successfully book tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(201);
    expect(response.body.booking.totalPrice).toBe(1000);

    const event = await Event.findById(eventId);
    expect(event.seatsAvailable).toBe(3);
  });

  test("should reject booking when seats are insufficient", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 10 });

    expect(response.statusCode).toBe(400);

    const event = await Event.findById(eventId);
    expect(event.seatsAvailable).toBe(5);
  });

  test("should reject invalid ticket count", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(response.statusCode).toBe(400);
  });

  test("should reject booking for past events", async () => {
    const pastEvent = await Event.create({
      eventCode: "EVT002",
      name: "Old Concert",
      venue: "Lucknow",
      category: "concert",
      date: new Date(Date.now() - 86400000),
      ticketPrice: 500,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.statusCode).toBe(400);
  });

  test("should return logged-in user's bookings", async () => {
    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
  });

  test("should cancel booking and restore seats", async () => {
    const bookingResponse = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    const bookingId = bookingResponse.body.booking._id;

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.booking.status).toBe("cancelled");

    const event = await Event.findById(eventId);
    expect(event.seatsAvailable).toBe(5);
  });


test("should reject cancelling the same booking twice", async () => {
  const bookingResponse = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  const bookingId = bookingResponse.body.booking._id;

  // First cancellation
  await request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${userToken}`);

  // Second cancellation
  const response = await request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.statusCode).toBe(400);

  const event = await Event.findById(eventId);
  expect(event.seatsAvailable).toBe(5);
});


test("should reject cancellation after event has started", async () => {
  const bookingResponse = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  const bookingId = bookingResponse.body.booking._id;

  // Simulate that the event has already started
  await Event.findByIdAndUpdate(eventId, {
    date: new Date(Date.now() - 86400000),
  });

  const response = await request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.statusCode).toBe(400);

  const booking = await Booking.findById(bookingId);
  expect(booking.status).toBe("confirmed");

  const event = await Event.findById(eventId);
  expect(event.seatsAvailable).toBe(3);
});


  test("should reject cancellation by another user", async () => {
    const bookingResponse = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 1 });

    const bookingId = bookingResponse.body.booking._id;

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(403);
  });

  test("should allow admin to add seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 10 });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(15);
  });

  test("should reject normal user from adding seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 10 });

    expect(response.statusCode).toBe(403);
  });
  
test("should reject booking with invalid event ID", async () => {
  const response = await request(app)
    .post("/api/events/invalid-id/book")
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 1 });

  expect(response.statusCode).toBe(400);
});

test("should reject cancellation with invalid booking ID", async () => {
  const response = await request(app)
    .post("/api/bookings/invalid-id/cancel")
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.statusCode).toBe(400);
});

});
