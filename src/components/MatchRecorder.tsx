"use client";

import { useMemo, useState } from "react";
import {
  Match,
  Player,
  PlayResult,
  PlayType,
  TeamSide
} from "@/types/volleyball";
import {
  PLAY_RESULT_OPTIONS,
  PLAY_TYPE_LABELS,
  addEvent,
  createEventBase,
  playerLabel,
  undoLastEvent,
  undoLastScore
} from "@/lib/match";

interface MatchRecorderProps {
  match: Match | null;
  players: Player[];
  onUpdate: (match: Match) => void;
}

const playTypes = Object.keys(PLAY_TYPE_LABELS) as PlayType[];

export function MatchRecorder({ match, players, onUpdate }: MatchRecorderProps) {
  const [playType, setPlayType] = useState<PlayType>("attack");
  const [playerId, setPlayerId] = useState("");
  const [result, setResult] = useState<PlayResult | "">("");
  const [subOutId, setSubOutId] = useState("");
  const [subInId, setSubInId] = useState("");

  const playerMap = useMemo(
    () => new Map(players.map((player) => [player.id, player])),
    [players]
  );

  if (!match) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-10 text-center text-slate-500">
        先に試合を作成してください。
      </section>
    );
  }

  const activeMatch = match;
  const currentSet = activeMatch.sets[activeMatch.currentSet - 1];
  const resultOptions = PLAY_RESULT_OPTIONS[playType] as readonly PlayResult[];
  const canSavePlay = Boolean(playerId && result);
  const recentEvents = [...activeMatch.events].slice(-10).reverse();

  function recordScore(scoringTeam: TeamSide) {
    onUpdate(
      addEvent(activeMatch, {
        ...createEventBase(activeMatch),
        eventType: "score",
        scoringTeam
      })
    );
  }

  function recordTimeout(team: TeamSide) {
    onUpdate(
      addEvent(activeMatch, {
        ...createEventBase(activeMatch),
        eventType: "timeout",
        team
      })
    );
  }

  function recordServeChange(team: TeamSide) {
    onUpdate(
      addEvent(activeMatch, {
        ...createEventBase(activeMatch),
        eventType: "serveChange",
        toServingTeam: team
      })
    );
  }

  function recordSetEnd() {
    onUpdate(
      addEvent(activeMatch, {
        ...createEventBase(activeMatch),
        eventType: "setEnd"
      })
    );
  }

  function recordSubstitution() {
    if (!subOutId || !subInId || subOutId === subInId) return;

    onUpdate(
      addEvent(activeMatch, {
        ...createEventBase(activeMatch),
        eventType: "substitution",
        playerOutId: subOutId,
        playerInId: subInId
      })
    );
    setSubOutId("");
    setSubInId("");
  }

  function savePlay() {
    if (!playerId || !result) return;

    const selectedResult = result;

    onUpdate(
      addEvent(activeMatch, {
        ...createEventBase(activeMatch),
        eventType: "play",
        playerId,
        playType,
        result: selectedResult
      })
    );
    setPlayerId("");
    setResult("");
  }

  function describeEvent(event: Match["events"][number]) {
    if (event.eventType === "play") {
      return `${PLAY_TYPE_LABELS[event.playType]} / ${playerLabel(
        playerMap.get(event.playerId)
      )} / ${event.result}`;
    }
    if (event.eventType === "score") {
      return `${event.scoringTeam === "ours" ? "自チーム" : "相手"} 得点`;
    }
    if (event.eventType === "timeout") {
      return `${event.team === "ours" ? "自チーム" : "相手"} タイムアウト`;
    }
    if (event.eventType === "substitution") {
      return `交代 ${playerLabel(playerMap.get(event.playerOutId))} → ${playerLabel(
        playerMap.get(event.playerInId)
      )}`;
    }
    if (event.eventType === "rotationChange") {
      return `ローテ R${event.fromRotation} → R${event.toRotation}`;
    }
    if (event.eventType === "serveChange") {
      return `サーブ権 ${event.toServingTeam === "ours" ? "自チーム" : "相手"}`;
    }
    return "セット終了";
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-4 lg:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-4">
        <div className="sticky top-0 z-10 rounded-md border border-line bg-white p-3 shadow-sm">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <button
              className="min-h-20 rounded-md bg-court-700 px-3 text-white tap-highlight"
              onClick={() => recordScore("ours")}
            >
              <span className="block text-sm font-bold">自チーム得点</span>
              <span className="block text-4xl font-black">{currentSet?.ourScore ?? 0}</span>
            </button>
            <div className="text-center">
              <div className="text-xs font-bold text-slate-500">SET {activeMatch.currentSet}</div>
              <div className="mt-1 rounded-md bg-slate-100 px-3 py-2 text-sm font-bold">
                R{activeMatch.currentRotation}
              </div>
              <div className="mt-1 text-xs font-bold text-slate-500">
                サーブ: {activeMatch.servingTeam === "ours" ? "自" : "相手"}
              </div>
            </div>
            <button
              className="min-h-20 rounded-md bg-slate-800 px-3 text-white tap-highlight"
              onClick={() => recordScore("opponent")}
            >
              <span className="block text-sm font-bold">相手得点</span>
              <span className="block text-4xl font-black">{currentSet?.opponentScore ?? 0}</span>
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              className="min-h-12 rounded-md border border-line bg-white font-bold tap-highlight"
              onClick={() => onUpdate(undoLastScore(activeMatch))}
            >
              得点取消
            </button>
            <button
              className="min-h-12 rounded-md border border-line bg-white font-bold tap-highlight"
              onClick={() => onUpdate(undoLastEvent(activeMatch))}
            >
              1つ戻す
            </button>
            <button
              className="min-h-12 rounded-md border border-red-200 bg-red-50 font-bold text-red-700 tap-highlight"
              onClick={recordSetEnd}
            >
              セット終了
            </button>
          </div>
        </div>

        <div className="rounded-md border border-line p-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">プレー記録</h2>
            <button
              className="min-h-11 rounded-md border border-line bg-white px-3 text-sm font-bold tap-highlight"
              onClick={() =>
                recordServeChange(activeMatch.servingTeam === "ours" ? "opponent" : "ours")
              }
            >
              サーブ権切替
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {playTypes.map((type) => (
              <button
                key={type}
                className={`min-h-14 rounded-md border text-sm font-bold tap-highlight sm:text-base ${
                  playType === type
                    ? "border-court-700 bg-court-700 text-white"
                    : "border-line bg-white"
                }`}
                onClick={() => {
                  setPlayType(type);
                  setResult("");
                }}
              >
                {PLAY_TYPE_LABELS[type]}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <div className="mb-2 text-sm font-bold text-slate-600">選手</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {players.map((player) => (
                <button
                  key={player.id}
                  className={`min-h-14 rounded-md border px-2 text-left tap-highlight ${
                    playerId === player.id
                      ? "border-court-700 bg-court-100 text-court-900"
                      : "border-line bg-white"
                  }`}
                  onClick={() => setPlayerId(player.id)}
                >
                  <span className="block text-base font-black">{playerLabel(player)}</span>
                  <span className="text-xs font-bold text-slate-500">{player.position}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 text-sm font-bold text-slate-600">結果</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {resultOptions.map((option) => (
                <button
                  key={option}
                  className={`min-h-14 rounded-md border text-lg font-black tap-highlight ${
                    result === option
                      ? "border-court-700 bg-court-700 text-white"
                      : "border-line bg-white"
                  }`}
                  onClick={() => setResult(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            className="mt-4 min-h-16 w-full rounded-md bg-court-700 text-xl font-black text-white tap-highlight disabled:bg-slate-300"
            disabled={!canSavePlay}
            onClick={savePlay}
          >
            記録する
          </button>
        </div>
      </div>

      <aside className="flex flex-col gap-4">
        <div className="rounded-md border border-line p-3">
          <h2 className="mb-3 text-lg font-bold">タイムアウト・交代</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="min-h-12 rounded-md border border-line bg-white font-bold tap-highlight"
              onClick={() => recordTimeout("ours")}
            >
              自TO
            </button>
            <button
              className="min-h-12 rounded-md border border-line bg-white font-bold tap-highlight"
              onClick={() => recordTimeout("opponent")}
            >
              相手TO
            </button>
          </div>
          <div className="mt-3 grid gap-2">
            <select
              className="h-12 rounded-md border border-line px-3"
              value={subOutId}
              onChange={(event) => setSubOutId(event.target.value)}
            >
              <option value="">OUT選手</option>
              {players.map((player) => (
                <option key={player.id} value={player.id}>
                  {playerLabel(player)}
                </option>
              ))}
            </select>
            <select
              className="h-12 rounded-md border border-line px-3"
              value={subInId}
              onChange={(event) => setSubInId(event.target.value)}
            >
              <option value="">IN選手</option>
              {players.map((player) => (
                <option key={player.id} value={player.id}>
                  {playerLabel(player)}
                </option>
              ))}
            </select>
            <button
              className="min-h-12 rounded-md bg-slate-800 font-bold text-white tap-highlight disabled:bg-slate-300"
              disabled={!subOutId || !subInId || subOutId === subInId}
              onClick={recordSubstitution}
            >
              交代記録
            </button>
          </div>
        </div>

        <div className="rounded-md border border-line p-3">
          <h2 className="mb-3 text-lg font-bold">直前の入力履歴</h2>
          <div className="flex max-h-[520px] flex-col gap-2 overflow-y-auto">
            {recentEvents.length === 0 ? (
              <div className="rounded-md bg-slate-50 px-3 py-6 text-center text-sm text-slate-500">
                まだ記録がありません。
              </div>
            ) : (
              recentEvents.map((event) => (
                <div key={event.id} className="rounded-md border border-line bg-white p-3">
                  <div className="text-xs font-bold text-slate-500">
                    S{event.setNumber} / R{event.rotationNumber}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {describeEvent(event)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </section>
  );
}
