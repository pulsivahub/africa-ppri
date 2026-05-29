/**
 * Africa PPRI API — Cloudflare Worker v2.1
 * African Public Participation Rights Index
 * Maintained by PulsivaHub (pulsivahub.org)
 *
 * Architecture: fetches country JSON from GitHub on first request,
 * then caches at Cloudflare edge for 24 hours. Worker stays small
 * regardless of how many countries are added.
 *
 * To add a country: push its JSON to /data/ on GitHub,
 * then add one line to COUNTRY_REGISTRY below and redeploy.
 *
 * Endpoints:
 *   GET /                              API info, version, available countries
 *   GET /v1                            Same as /
 *   GET /v1/countries                  List all available country codes
 *   GET /v1/ppri/:code                 Full country record
 *   GET /v1/ppri/:code/mechanisms      All mechanisms (summary view)
 *   GET /v1/ppri/:code/mechanisms/:id  Single mechanism (full detail)
 *   GET /v1/ppri/:code/urgent          IMMEDIATE mechanisms only
 *   GET /v1/ppri/:code/situations      Citizen situations
 *   GET /v1/ppri/:code/chapters/:n     Mechanisms by constitutional chapter
 */

// ── COUNTRY REGISTRY ──────────────────────────────────────────────────────────
// Add new countries here as data files are published to GitHub.
// The file name must match the filename in /data/ on the main branch.

const GITHUB_RAW = "https://raw.githubusercontent.com/pulsivahub/africa-ppri/main/data";

const COUNTRY_REGISTRY = {
  "za": { name: "South Africa", file: "south-africa-v3.json" },
  "ke": { name: "Kenya",        file: "kenya-v1.json"        },
  // "ng": { name: "Nigeria",      file: "nigeria-v1.json"     },
  // "gh": { name: "Ghana",        file: "ghana-v1.json"       },
};

// ── CORS ──────────────────────────────────────────────────────────────────────
// Open CORS — public civic dataset, no barriers for developers.
const CORS = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// ── HELPERS ───────────────────────────────────────────────────────────────────

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type":  "application/json",
      "Cache-Control": "public, max-age=3600",
      ...CORS,
    },
  });
}

function err(msg, status = 404) {
  return json({ error: msg, status }, status);
}

// Fetch a country record from GitHub with 24-hour Cloudflare edge caching.
// Returns null if the country is not in the registry or the fetch fails.
async function get(code) {
  const entry = COUNTRY_REGISTRY[code.toLowerCase()];
  if (!entry) return null;

  const url = `${GITHUB_RAW}/${entry.file}`;
  try {
    const res = await fetch(url, {
      headers: { "Accept": "application/json" },
      cf: { cacheTtl: 86400, cacheEverything: true },
    });
    if (!res.ok) {
      console.error(`GitHub fetch failed for ${code}: ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (e) {
    console.error(`GitHub fetch error for ${code}:`, e);
    return null;
  }
}

// Lightweight summary of a mechanism for the list endpoint.
// Full detail is returned only by /mechanisms/:id.
function summarise(m) {
  return {
    id:             m.id,
    title:          m.title,
    plain_summary:  m.plain_summary,
    urgency:        m.urgency,
    chapter:        m.chapter,
    section_ref:    m.section_ref,
    mechanism_type: m.mechanism_type,
    access: {
      requires_lawyer:    m.access?.requires_lawyer,
      free_help_possible: m.access?.free_help_possible,
      cost_level:         m.access?.cost_level,
    },
  };
}

// ── ROUTE HANDLER ─────────────────────────────────────────────────────────────

async function handle(request) {
  const url  = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  // CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }

  // Only GET
  if (request.method !== "GET") {
    return err("Method not allowed. Only GET is supported.", 405);
  }

  // ── / and /v1 — API info ──────────────────────────────────────────────────
  if (path === "/" || path === "/v1") {
    return json({
      name:        "Africa PPRI API",
      version:     "2.1.0",
      description: "African Public Participation Rights Index — structured data on constitutional rights enforcement mechanisms across Africa",
      maintainer:  "PulsivaHub",
      website:     "https://pulsivahub.org",
      licence:     "CC BY-NC 4.0",
      github:      "https://github.com/pulsivahub/africa-ppri",
      cite_as:     "Mshelia, S. (2026). African Public Participation Rights Index [Dataset]. PulsivaHub. https://github.com/pulsivahub/africa-ppri",
      endpoints: {
        countries:          "GET /v1/countries",
        full_record:        "GET /v1/ppri/{code}",
        mechanisms_list:    "GET /v1/ppri/{code}/mechanisms",
        mechanism_detail:   "GET /v1/ppri/{code}/mechanisms/{id}",
        urgent_mechanisms:  "GET /v1/ppri/{code}/urgent",
        citizen_situations: "GET /v1/ppri/{code}/situations",
        mechanisms_by_chapter: "GET /v1/ppri/{code}/chapters/{number}",
      },
      available_countries: Object.keys(COUNTRY_REGISTRY).length,
      countries: Object.entries(COUNTRY_REGISTRY).map(([code, info]) => ({
        code,
        name: info.name,
        url:  `/v1/ppri/${code}`,
      })),
    });
  }

  // ── /v1/countries ─────────────────────────────────────────────────────────
  if (path === "/v1/countries") {
    return json({
      count: Object.keys(COUNTRY_REGISTRY).length,
      countries: Object.entries(COUNTRY_REGISTRY).map(([code, info]) => ({
        code,
        name: info.name,
        url:  `/v1/ppri/${code}`,
      })),
    });
  }

  // ── /v1/ppri/:code — full record ──────────────────────────────────────────
  const full = path.match(/^\/v1\/ppri\/([a-z]{2})$/i);
  if (full) {
    const code = full[1].toLowerCase();
    if (!COUNTRY_REGISTRY[code]) {
      return err(`No record for '${code.toUpperCase()}'. See /v1/countries.`);
    }
    const data = await get(code);
    if (!data) return err(`Could not retrieve data for '${code.toUpperCase()}'. Try again shortly.`, 503);
    return json(data);
  }

  // ── /v1/ppri/:code/mechanisms — summary list ──────────────────────────────
  const mechList = path.match(/^\/v1\/ppri\/([a-z]{2})\/mechanisms$/i);
  if (mechList) {
    const code = mechList[1].toLowerCase();
    if (!COUNTRY_REGISTRY[code]) return err(`No record for '${code.toUpperCase()}'.`);
    const data = await get(code);
    if (!data) return err(`Could not retrieve data for '${code.toUpperCase()}'.`, 503);
    const mechs = (data.mechanisms || []).map(summarise);
    return json({
      country:          data.country,
      country_code:     data.country_code,
      total_mechanisms: mechs.length,
      mechanisms:       mechs,
    });
  }

  // ── /v1/ppri/:code/mechanisms/:id — single mechanism detail ───────────────
  const mechDetail = path.match(/^\/v1\/ppri\/([a-z]{2})\/mechanisms\/(.+)$/i);
  if (mechDetail) {
    const code = mechDetail[1].toLowerCase();
    const id   = mechDetail[2];
    if (!COUNTRY_REGISTRY[code]) return err(`No record for '${code.toUpperCase()}'.`);
    const data = await get(code);
    if (!data) return err(`Could not retrieve data for '${code.toUpperCase()}'.`, 503);
    const mech = (data.mechanisms || []).find(m => m.id === id);
    if (!mech) return err(`Mechanism '${id}' not found. See /v1/ppri/${code}/mechanisms for all IDs.`);
    return json(mech);
  }

  // ── /v1/ppri/:code/urgent — IMMEDIATE mechanisms ──────────────────────────
  const urgent = path.match(/^\/v1\/ppri\/([a-z]{2})\/urgent$/i);
  if (urgent) {
    const code = urgent[1].toLowerCase();
    if (!COUNTRY_REGISTRY[code]) return err(`No record for '${code.toUpperCase()}'.`);
    const data = await get(code);
    if (!data) return err(`Could not retrieve data for '${code.toUpperCase()}'.`, 503);
    const imm = (data.mechanisms || []).filter(m => m.urgency === "IMMEDIATE");
    return json({
      country:              data.country,
      country_code:         data.country_code,
      urgency_level:        "IMMEDIATE",
      description:          "These mechanisms require action today. Rights may be permanently lost without immediate action.",
      count:                imm.length,
      urgent_mechanisms:    imm,
    });
  }

  // ── /v1/ppri/:code/situations — citizen situations ────────────────────────
  const situations = path.match(/^\/v1\/ppri\/([a-z]{2})\/situations$/i);
  if (situations) {
    const code = situations[1].toLowerCase();
    if (!COUNTRY_REGISTRY[code]) return err(`No record for '${code.toUpperCase()}'.`);
    const data = await get(code);
    if (!data) return err(`Could not retrieve data for '${code.toUpperCase()}'.`, 503);
    const sits = data.citizen_situations || [];
    return json({
      country:      data.country,
      country_code: data.country_code,
      count:        sits.length,
      situations:   sits,
    });
  }

  // ── /v1/ppri/:code/chapters/:n — mechanisms by chapter ────────────────────
  const chapter = path.match(/^\/v1\/ppri\/([a-z]{2})\/chapters\/(\d+)$/i);
  if (chapter) {
    const code = chapter[1].toLowerCase();
    const ch   = parseInt(chapter[2], 10);
    if (!COUNTRY_REGISTRY[code]) return err(`No record for '${code.toUpperCase()}'.`);
    const data = await get(code);
    if (!data) return err(`Could not retrieve data for '${code.toUpperCase()}'.`, 503);
    const mechs = (data.mechanisms || []).filter(m => m.chapter === ch);
    return json({
      country:      data.country,
      country_code: data.country_code,
      chapter:      ch,
      count:        mechs.length,
      mechanisms:   mechs.map(summarise),
    });
  }

  // ── 404 ───────────────────────────────────────────────────────────────────
  return err(`Endpoint not found: ${path}. See / for available endpoints.`);
}

// ── ENTRY POINT ───────────────────────────────────────────────────────────────

export default {
  async fetch(request, env, ctx) {
    try {
      return await handle(request);
    } catch (e) {
      console.error("PPRI Worker error:", e);
      return err("Internal server error. Please try again.", 500);
    }
  },
};
