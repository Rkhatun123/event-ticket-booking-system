
const request = require("supertest");
const app = require("../src/app");

describe("Health Check API", () => {
  test("should return 200 when the server is healthy", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Server is running",
    });
  });
});
