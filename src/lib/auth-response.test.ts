import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { authApiErrorMessage, readAuthApiResponse } from "./auth-response.ts";

const registerPage = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const loginPage = readFileSync(new URL("../app/login/page.tsx", import.meta.url), "utf8");

describe("Auth form API responses", () => {
  it("reads JSON error payloads from register and login", async () => {
    const response = new Response(JSON.stringify({ error: "An account with that email already exists." }), {
      status: 409,
      headers: { "content-type": "application/json" },
    });
    const data = await readAuthApiResponse(response);
    assert.equal(data.error, "An account with that email already exists.");
    assert.equal(
      authApiErrorMessage(response, data, "Could not create account", "The site is temporarily unavailable. Please try again in a few minutes."),
      "An account with that email already exists.",
    );
  });

  it("does not treat an HTML payment or outage page as a successful signup", async () => {
    const response = new Response("<html>Payment required</html>", {
      status: 402,
      headers: { "content-type": "text/html" },
    });
    const data = await readAuthApiResponse(response);
    assert.equal(data.user, undefined);
    assert.equal(
      authApiErrorMessage(
        response,
        data,
        "Could not create account",
        "El sitio no está disponible temporalmente. Inténtalo de nuevo en unos minutos.",
      ),
      "El sitio no está disponible temporalmente. Inténtalo de nuevo en unos minutos.",
    );
  });

  it("falls back when JSON cannot be parsed", async () => {
    const response = new Response("not-json", {
      status: 500,
      headers: { "content-type": "application/json" },
    });
    const data = await readAuthApiResponse(response);
    assert.equal(authApiErrorMessage(response, data, "Could not sign in"), "Could not sign in");
  });

  it("makes the register and login forms show a real error when the response is not usable JSON", () => {
    for (const source of [registerPage, loginPage]) {
      assert.match(source, /readAuthApiResponse/);
      assert.match(source, /authApiErrorMessage/);
      assert.match(source, /catch \{/);
      assert.doesNotMatch(source, /await res\.json\(\)/);
    }
    assert.match(registerPage, /couldNotCreateAccount/);
    assert.match(loginPage, /couldNotSignIn/);
    assert.match(registerPage, /siteTemporarilyUnavailable/);
    assert.match(loginPage, /siteTemporarilyUnavailable/);
  });
});
