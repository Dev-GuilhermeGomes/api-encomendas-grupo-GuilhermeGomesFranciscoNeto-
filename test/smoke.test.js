const test = require("node:test");
const assert = require("node:assert");

process.env.JWT_SECRET = "test-only-secret-for-api-security-tests";

const app = require("../src/server");

test("a aplicação carrega", () => {
  assert.ok(app);
});
