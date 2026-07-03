"use client";

import { useMemo, useState } from "react";
import { Match, Team, TeamSide } from "@/types/volleyball";
import {
  createEmptySets,
  createRotations,
  playerLabel,
  todayString,
  uid
} from "@/lib/match";

interface MatchSetupProps {
  team: Team;
  onCreate: (match: Match) => void;
}

export function MatchSetup({ team, onCreate }: MatchSetupProps) {
  const [date, setDate] = useState(todayString());
  const [setCount, setSetCount] = useState(5);
  const [opponentName, setOpponentName] = useState("");
  const [ourTeamName, setOurTeamName] = useState(team.name);
  const [opponentTeamName, setOpponentTeamName] = useState("");
  const [startingPlayerIds, setStartingPlayerIds] = useState<string[]>([]);
  const [liberoId, setLiberoId] = useState("");
  const [serveOrder, setServeOrder] = useState<string[]>(Array(6).fill(""));
  const [firstServe, setFirstServe] = useState<TeamSide>("ours");

  const starters = useMemo(
    () => team.players.filter((player) => startingPlayerIds.includes(player.id)),
    [team.players, startingPlayerIds]
  );

  const canCreate =
    opponentTeamName.trim().length > 0 &&
    ourTeamName.trim().length > 0 &&
    startingPlayerIds.length === 6 &&
    serveOrder.every(Boolean) &&
    new Set(serveOrder).size === 6;

  function toggleStarter(playerId: string) {
    setStartingPlayerIds((current) => {
      const next = current.includes(playerId)
        ? current.filter((id) => id !== playerId)
        : current.length < 6
          ? [...current, playerId]
          : current;

      setServeOrder((order) => {
        const cleaned = order.filter((id) => next.includes(id));
        return [...cleaned, ...next.filter((id) => !cleaned.includes(id)), "", "", "", ""].slice(
          0,
          6
        );
      });

      return next;
    });
  }

  function createMatch() {
    if (!canCreate) return;

    const now = new Date().toISOString();
    const match: Match = {
      id: uid("match"),
      date,
      opponentName: opponentName.trim() || opponentTeamName.trim(),
      setCount,
      ourTeamName: ourTeamName.trim(),
      opponentTeamName: opponentTeamName.trim(),
      startingPlayerIds,
      liberoId: liberoId || undefined,
      serveOrder,
      firstServe,
      servingTeam: firstServe,
      currentSet: 1,
      currentRotation: 1,
      sets: createEmptySets(setCount),
      rotations: createRotations(serveOrder),
      events: [],
      status: "inProgress",
      createdAt: now,
      updatedAt: now
    };

    onCreate(match);
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">試合開始設定</h1>
        <p className="text-sm text-slate-600">
          スタメン6人とサーブ順を決めると、ローテーション表が自動作成されます。
        </p>
      </div>

      <div className="grid gap-4 rounded-md border border-line bg-court-50 p-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
          日付
          <input
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
          セット数
          <select
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            value={setCount}
            onChange={(event) => setSetCount(Number(event.target.value))}
          >
            <option value={3}>3セット</option>
            <option value={5}>5セット</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
          自チーム名
          <input
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            value={ourTeamName}
            onChange={(event) => setOurTeamName(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
          相手チーム名
          <input
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            value={opponentTeamName}
            onChange={(event) => {
              setOpponentTeamName(event.target.value);
              setOpponentName(event.target.value);
            }}
            placeholder="例：白峰大学"
          />
        </label>
      </div>

      <div className="rounded-md border border-line p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">スタメン6人</h2>
          <span className="rounded-md bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
            {startingPlayerIds.length}/6
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {team.players.map((player) => {
            const selected = startingPlayerIds.includes(player.id);
            return (
              <button
                key={player.id}
                className={`min-h-16 rounded-md border px-3 text-left tap-highlight ${
                  selected
                    ? "border-court-700 bg-court-100 text-court-900"
                    : "border-line bg-white text-slate-800"
                }`}
                onClick={() => toggleStarter(player.id)}
              >
                <span className="block text-lg font-bold">{playerLabel(player)}</span>
                <span className="text-sm text-slate-500">{player.position}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_260px]">
        <div className="rounded-md border border-line p-4">
          <h2 className="mb-3 text-lg font-bold text-slate-900">サーブ順</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <label key={index} className="flex flex-col gap-2 text-sm font-semibold">
                {index + 1}番
                <select
                  className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
                  value={serveOrder[index] ?? ""}
                  onChange={(event) => {
                    const next = [...serveOrder];
                    next[index] = event.target.value;
                    setServeOrder(next);
                  }}
                >
                  <option value="">選択</option>
                  {starters.map((player) => (
                    <option key={player.id} value={player.id}>
                      {playerLabel(player)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-md border border-line p-4">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            リベロ
            <select
              className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
              value={liberoId}
              onChange={(event) => setLiberoId(event.target.value)}
            >
              <option value="">なし / 未設定</option>
              {team.players.map((player) => (
                <option key={player.id} value={player.id}>
                  {playerLabel(player)}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-col gap-2 text-sm font-semibold">
            最初のサーブ権
            <div className="grid grid-cols-2 gap-2">
              {(["ours", "opponent"] as TeamSide[]).map((side) => (
                <button
                  key={side}
                  className={`min-h-12 rounded-md border font-bold tap-highlight ${
                    firstServe === side
                      ? "border-court-700 bg-court-700 text-white"
                      : "border-line bg-white"
                  }`}
                  onClick={() => setFirstServe(side)}
                >
                  {side === "ours" ? "自チーム" : "相手"}
                </button>
              ))}
            </div>
          </div>
          <button
            className="mt-auto min-h-14 rounded-md bg-court-700 px-5 text-lg font-bold text-white tap-highlight disabled:bg-slate-300"
            onClick={createMatch}
            disabled={!canCreate}
          >
            試合を開始
          </button>
        </div>
      </div>
    </section>
  );
}
