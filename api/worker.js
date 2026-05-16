/**
 * Africa PPRI API — Cloudflare Worker
 * African Public Participation Rights Index
 * Maintained by PulsivaHub / African Centre for Cities, UCT
 *
 * Deploy to Cloudflare Workers. The data files must be bundled with
 * the worker or fetched from the GitHub repository raw URLs.
 *
 * API endpoints:
 *   GET /                          → API info and available countries
 *   GET /v1                        → Same as /
 *   GET /v1/countries              → List of available country codes and names
 *   GET /v1/ppri/:code             → Full record for a country (e.g. /v1/ppri/za)
 *   GET /v1/ppri/:code/mechanisms  → Participation mechanisms only
 *   GET /v1/ppri/:code/legislation → Enabling legislation only
 *   GET /v1/ppri/:code/oversight   → Oversight bodies only
 *
 * All responses are JSON with CORS headers set to allow any origin.
 * This is intentional — the data is public and reuse is encouraged.
 */

// ── DATA ─────────────────────────────────────────────────────────────────────
// In production, fetch from GitHub raw URLs or bundle with wrangler.
// For development, data is embedded below.
// When adding a country, add its code and raw GitHub URL to COUNTRY_URLS.

const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/pulsivahub/africa-ppri/main/data";

const COUNTRY_REGISTRY = {
  "za": { name: "South Africa", file: "south-africa.json" },
  // Add new countries here as they are added to the dataset:
  // "ke": { name: "Kenya", file: "kenya.json" },
  // "ng": { name: "Nigeria", file: "nigeria.json" },
  // "gh": { name: "Ghana", file: "ghana.json" },
};

// ── CORS HEADERS ─────────────────────────────────────────────────────────────
// Open CORS — this is a public civic dataset. Developers should be able to
// query it from any origin without barriers.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// ── JSON RESPONSE HELPER ─────────────────────────────────────────────────────
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type":  "application/json",
      "Cache-Control": "public, max-age=3600", // cache 1 hour — data changes infrequently
      ...CORS_HEADERS,
    },
  });
}

function errorResponse(message, status = 404) {
  return jsonResponse({ error: message, status }, status);
}

// ── FETCH COUNTRY DATA ────────────────────────────────────────────────────────
// Fetches the JSON file from GitHub on each request.
// Cloudflare's edge caching means this is fast in practice.
// In production you could use KV storage for even faster access.
async function fetchCountryData(countryCode) {
  const entry = COUNTRY_REGISTRY[countryCode.toLowerCase()];
  if (!entry) return null;

  const url = `${GITHUB_RAW_BASE}/${entry.file}`;
  const res = await fetch(url, {
    headers: { "Accept": "application/json" },
    cf: { cacheTtl: 3600, cacheEverything: true }, // Cloudflare edge cache
  });

  if (!res.ok) return null;
  return await res.json();
}

// ── ROUTE HANDLER ─────────────────────────────────────────────────────────────
async function handleRequest(request) {
  const url  = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/"; // strip trailing slashes

  // OPTIONS — CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  // Only GET is supported
  if (request.method !== "GET") {
    return errorResponse("Method not allowed. Only GET requests are supported.", 405);
  }

  // ── ROOT and /v1 — API info ─────────────────────────────────────────────
  if (path === "/" || path === "/v1") {
    return jsonResponse({
      name:        "Africa PPRI API",
      version:     "1.0.0",
      description: "African Public Participation Rights Index — structured data on public participation rights, enabling legislation, and civic access mechanisms across Africa",
      maintainer:  "PulsivaHub / African Centre for Cities, University of Cape Town",
      licence:     "CC BY 4.0",
      cite_as:     "Mshelia, S. (2026). African Public Participation Rights Index. PulsivaHub / African Centre for Cities, UCT. https://github.com/pulsivahub/africa-ppri",
      endpoints: {
        list_countries:  "/v1/countries",
        country_record:  "/v1/ppri/{country_code}",
        mechanisms_only: "/v1/ppri/{country_code}/mechanisms",
        legislation:     "/v1/ppri/{country_code}/legislation",
        oversight:       "/v1/ppri/{country_code}/oversight",
      },
      available_countries: Object.keys(COUNTRY_REGISTRY).length,
      schema:  `${GITHUB_RAW_BASE}/_schema.json`,
      github:  "https://github.com/pulsivahub/africa-ppri",
    });
  }

  // ── /v1/countries — list all available countries ────────────────────────
  if (path === "/v1/countries") {
    const countries = Object.entries(COUNTRY_REGISTRY).map(([code, info]) => ({
      code,
      name: info.name,
      url: `/v1/ppri/${code}`,
    }));
    return jsonResponse({
      count:     countries.length,
      countries,
    });
  }

  // ── /v1/ppri/:code — full record ────────────────────────────────────────
  const fullMatch = path.match(/^\/v1\/ppri\/([a-z]{2})$/i);
  if (fullMatch) {
    const code = fullMatch[1].toLowerCase();
    const data = await fetchCountryData(code);
    if (!data) {
      return errorResponse(
        `No record found for country code '${code.toUpperCase()}'. See /v1/countries for available countries.`
      );
    }
    return jsonResponse(data);
  }

  // ── /v1/ppri/:code/mechanisms ────────────────────────────────────────────
  const mechanismsMatch = path.match(/^\/v1\/ppri\/([a-z]{2})\/mechanisms$/i);
  if (mechanismsMatch) {
    const code = mechanismsMatch[1].toLowerCase();
    const data = await fetchCountryData(code);
    if (!data) return errorResponse(`No record found for '${code.toUpperCase()}'.`);
    return jsonResponse({
      country:    data.country,
      country_code: data.country_code,
      count:      data.participation_mechanisms?.length || 0,
      mechanisms: data.participation_mechanisms || [],
    });
  }

  // ── /v1/ppri/:code/legislation ───────────────────────────────────────────
  const legislationMatch = path.match(/^\/v1\/ppri\/([a-z]{2})\/legislation$/i);
  if (legislationMatch) {
    const code = legislationMatch[1].toLowerCase();
    const data = await fetchCountryData(code);
    if (!data) return errorResponse(`No record found for '${code.toUpperCase()}'.`);
    return jsonResponse({
      country:              data.country,
      country_code:         data.country_code,
      constitutional_basis: data.constitution,
      enabling_legislation: data.enabling_legislation || [],
    });
  }

  // ── /v1/ppri/:code/oversight ─────────────────────────────────────────────
  const oversightMatch = path.match(/^\/v1\/ppri\/([a-z]{2})\/oversight$/i);
  if (oversightMatch) {
    const code = oversightMatch[1].toLowerCase();
    const data = await fetchCountryData(code);
    if (!data) return errorResponse(`No record found for '${code.toUpperCase()}'.`);
    return jsonResponse({
      country:          data.country,
      country_code:     data.country_code,
      oversight_bodies: data.oversight_bodies || [],
    });
  }

  // ── 404 ──────────────────────────────────────────────────────────────────
  return errorResponse(
    `Endpoint not found: ${path}. See / for available endpoints.`
  );
}

// ── ENTRY POINT ───────────────────────────────────────────────────────────────
export default {
  async fetch(request, env, ctx) {
    try {
      return await handleRequest(request);
    } catch (err) {
      console.error("PPRI Worker error:", err);
      return errorResponse("Internal server error. Please try again.", 500);
    }
  },
};
