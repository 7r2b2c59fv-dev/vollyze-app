"use client";

import { useEffect, useMemo, useState } from "react";
import { AnalyticsView } from "@/components/AnalyticsView";
import { HistoryView } from "@/components/HistoryView";
import { MatchRecorder } from "@/components/MatchRecorder";
import { MatchSetup } from "@/components/MatchSetup";
import { RotationSetup } from "@/components/RotationSetup";
import { TeamSetup } from "@/components/TeamSetup";
import { rebuildMatch, uid } from "@/lib/match";
import {
  loadActiveMatchId,
  loadMatches,
  loadTeam,
  saveActiveMatchId,
  saveMatches,
  saveTeam
} from "@/lib/storage";
import { Match, Team } from "@/types/volleyball";

type TabKey = "team" | "match" | "rotation" | "record" | "analytics" | "history";

const tabs: { key: TabKey; label: string }[] = [
  { key: "team", label: "選手" },
  { key: "match", label: "試合作成" },
  { key: "rotation", label: "ローテ" },
  { key: "record", label: "記録" },
  { key: "analytics", label: "集計" },
  { key: "history", label: "履歴" }
];

function createDefaultTeam(): Team {
  const now = new Date().toISOString();
  return {
    id: uid("team"),
    name: "自チーム",
    players: [],
    createdAt: now,
    updatedAt: now
  };
}

export default function Home() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("team");
  const [team, setTeam] = useState<Team>(createDefaultTeam);
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);

  useEffect(() => {
    const storedTeam = loadTeam();
    const storedMatches = loadMatches().map((match) => rebuildMatch(match));
    const storedActiveId = loadActiveMatchId();
    const fallbackActiveId = storedMatches[0]?.id ?? null;

    setTeam(storedTeam ?? createDefaultTeam());
    setMatches(storedMatches);
    setActiveMatchId(
      storedMatches.some((match) => match.id === storedActiveId)
        ? storedActiveId
        : fallbackActiveId
    );
    setActiveTab(storedMatches.length > 0 ? "record" : "team");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveTeam(team);
  }, [ready, team]);

  useEffect(() => {
    if (!ready) return;
    saveMatches(matches);
  }, [ready, matches]);

  useEffect(() => {
    if (!ready) return;
    saveActiveMatchId(activeMatchId);
  }, [ready, activeMatchId]);

  const activeMatch = useMemo(() => {
    return matches.find((match) => match.id === activeMatchId) ?? null;
  }, [matches, activeMatchId]);

  function upsertMatch(match: Match) {
    const rebuilt = rebuildMatch(match);
    setMatches((current) => {
      const exists = current.some((item) => item.id === rebuilt.id);
      const next = exists
        ? current.map((item) => (item.id === rebuilt.id ? rebuilt : item))
        : [rebuilt, ...current];
      return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });
    setActiveMatchId(rebuilt.id);
  }

  function createMatch(match: Match) {
    upsertMatch(match);
    setActiveTab("record");
  }

  function openMatch(matchId: string) {
    setActiveMatchId(matchId);
    setActiveTab("record");
  }

  function deleteMatch(matchId: string) {
    setMatches((current) => current.filter((match) => match.id !== matchId));
    if (activeMatchId === matchId) {
      const nextMatch = matches.find((match) => match.id !== matchId);
      setActiveMatchId(nextMatch?.id ?? null);
    }
  }

  const activeTitle = activeMatch
    ? `${activeMatch.date} ${activeMatch.ourTeamName} vs ${activeMatch.opponentTeamName}`
    : "試合未作成";

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs font-black text-court-700">
              VOLLEY RECORD MVP
            </div>
            <div className="mt-1 text-xl font-black">バレーボール試合記録</div>
            <div className="mt-1 text-sm text-slate-600">{activeTitle}</div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:w-[520px]">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`min-h-11 rounded-md border text-sm font-bold tap-highlight ${
                  activeTab === tab.key
                    ? "border-court-700 bg-court-700 text-white"
                    : "border-line bg-white text-slate-700"
                }`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {!ready ? (
        <div className="px-4 py-16 text-center text-slate-500">読み込み中...</div>
      ) : (
        <>
          {activeTab === "team" && <TeamSetup team={team} onChange={setTeam} />}
          {activeTab === "match" && <MatchSetup team={team} onCreate={createMatch} />}
          {activeTab === "rotation" && (
            <RotationSetup match={activeMatch} players={team.players} onUpdate={upsertMatch} />
          )}
          {activeTab === "record" && (
            <MatchRecorder match={activeMatch} players={team.players} onUpdate={upsertMatch} />
          )}
          {activeTab === "analytics" && (
            <AnalyticsView match={activeMatch} players={team.players} />
          )}
          {activeTab === "history" && (
            <HistoryView
              matches={matches}
              activeMatchId={activeMatchId}
              players={team.players}
              onOpen={openMatch}
              onDelete={deleteMatch}
            />
          )}
        </>
      )}
    </main>
  );
}
