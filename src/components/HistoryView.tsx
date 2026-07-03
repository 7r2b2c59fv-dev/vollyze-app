"use client";

import { Match, Player } from "@/types/volleyball";
import { exportMatchCsv } from "@/lib/stats";

interface HistoryViewProps {
  matches: Match[];
  activeMatchId: string | null;
  players: Player[];
  onOpen: (matchId: string) => void;
  onDelete: (matchId: string) => void;
}

export function HistoryView({
  matches,
  activeMatchId,
  players,
  onOpen,
  onDelete
}: HistoryViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">試合履歴</h1>
        <p className="text-sm text-slate-600">
          localStorageに保存されている試合です。開くと記録・集計画面の対象になります。
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-md border border-line px-4 py-10 text-center text-slate-500">
          まだ試合履歴がありません。
        </div>
      ) : (
        <div className="grid gap-3">
          {matches.map((match) => {
            const score = match.sets
              .map((set) => `${set.ourScore}-${set.opponentScore}`)
              .join(" / ");
            return (
              <div
                key={match.id}
                className={`rounded-md border p-4 ${
                  match.id === activeMatchId ? "border-court-700 bg-court-50" : "border-line"
                }`}
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-500">{match.date}</div>
                    <div className="mt-1 text-xl font-black text-slate-900">
                      {match.ourTeamName} vs {match.opponentTeamName}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {score} / イベント {match.events.length}件 / {match.status}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 md:w-[330px]">
                    <button
                      className="min-h-12 rounded-md bg-court-700 font-bold text-white tap-highlight"
                      onClick={() => onOpen(match.id)}
                    >
                      開く
                    </button>
                    <button
                      className="min-h-12 rounded-md border border-line bg-white font-bold tap-highlight"
                      onClick={() => exportMatchCsv(match, players)}
                    >
                      CSV
                    </button>
                    <button
                      className="min-h-12 rounded-md border border-red-200 bg-white font-bold text-red-600 tap-highlight"
                      onClick={() => onDelete(match.id)}
                    >
                      削除
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
