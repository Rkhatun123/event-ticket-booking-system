
require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");

describe("Event API", () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  });

  beforeEach(async () => {
    await mongoose.connection.collection("events").deleteMany({});
    await mongoose.connection.collection("users").deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test("should reject event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send({
        eventCode: "EVT001",
        name: "Music Concert",
        venue: "Lucknow",
        category: "concert",
        date: "2027-01-15T18:00:00.000Z",
        ticketPrice: 500,
        seatsAvailable: 100,
      });

    expect(response.statusCode).toBe(401);
  });

test("should reject event creation by a normal user", async () => {
  const registerResponse = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Normal User",
      email: "normal@example.com",
      password: "Password123",
    });

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: "normal@example.com",
      password: "Password123",
    });

  const response = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${loginResponse.body.token}`)
    .send({
      eventCode: "EVT001",
      name: "Music Concert",
      venue: "Lucknow",
      category: "concert",
      date: "2027-01-15T18:00:00.000Z",
      ticketPrice: 500,
      seatsAvailable: 100,
    });

  expect(response.statusCode).toBe(403);
});

});

