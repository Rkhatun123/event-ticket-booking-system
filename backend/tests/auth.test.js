
require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");

describe("Authentication API", () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  });

  beforeEach(async () => {
    await mongoose.connection.collection("users").deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // REGISTER TESTS

  test("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Rani",
        email: "rani@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe("rani@example.com");
  });

  test("should reject registration with existing email", async () => {
    const user = {
      name: "Rani",
      email: "rani@example.com",
      password: "Password123",
    };

    await request(app).post("/api/auth/register").send(user);

    const response = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(response.statusCode).toBe(409);
  });

  test("should reject registration without email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Rani",
        password: "Password123",
      });

    expect(response.statusCode).toBe(400);
  });

  // LOGIN TESTS

  test("should login successfully with valid credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Rani",
        email: "rani@example.com",
        password: "Password123",
      });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "rani@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Login successful");
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe("rani@example.com");
  });

  test("should reject login with incorrect password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Rani",
        email: "rani@example.com",
        password: "Password123",
      });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "rani@example.com",
        password: "WrongPassword",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject login with non-existing email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject login without credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "rani@example.com",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
