import { Match, Team } from "@/types/volleyball";

const TEAM_KEY = "volleyball-recorder-team-v1";
const MATCHES_KEY = "volleyball-recorder-matches-v1";
const ACTIVE_MATCH_KEY = "volleyball-recorder-active-match-v1";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadTeam() {
  return readJson<Team | null>(TEAM_KEY, null);
}

export function saveTeam(team: Team) {
  writeJson(TEAM_KEY, team);
}

export function loadMatches() {
  return readJson<Match[]>(MATCHES_KEY, []);
}

export function saveMatches(matches: Match[]) {
  writeJson(MATCHES_KEY, matches);
}

export function loadActiveMatchId() {
  return readJson<string | null>(ACTIVE_MATCH_KEY, null);
}

export function saveActiveMatchId(matchId: string | null) {
  writeJson(ACTIVE_MATCH_KEY, matchId);
}
