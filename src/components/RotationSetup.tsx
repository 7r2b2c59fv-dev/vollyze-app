"use client";

import { Match, Player } from "@/types/volleyball";
import {
  ROTATION_LABELS,
  addEvent,
  createEventBase,
  playerLabel,
  previousRotation,
  nextRotation
} from "@/lib/match";

interface RotationSetupProps {
  match: Match | null;
  players: Player[];
  onUpdate: (match: Match) => void;
}

export function RotationSetup({ match, players, onUpdate }: RotationSetupProps) {
  const playerMap = new Map(players.map((player) => [player.id, player]));

  if (!match) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-10 text-center text-slate-500">
        先に試合を作成してください。
      </section>
    );
  }

  const currentRotation = match.rotations[match.currentRotation - 1];

  function changeRotation(toRotation: number) {
    if (!match || toRotation === match.currentRotation) return;
    onUpdate(
      addEvent(match, {
        ...createEventBase(match),
        eventType: "rotationChange",
        fromRotation: match.currentRotation,
        toRotation
      })
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">スタメン・ローテーション設定</h1>
        <p className="text-sm text-slate-600">
          MVPでは現在ローテを手動で修正できます。サイドアウト時は自チームのローテが自動で1つ進みます。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        <div className="rounded-md border border-line bg-court-50 p-4">
          <div className="text-sm font-bold text-slate-500">現在ローテ</div>
          <div className="mt-1 text-5xl font-black text-court-900">R{match.currentRotation}</div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              className="min-h-14 rounded-md border border-line bg-white font-bold tap-highlight"
              onClick={() => changeRotation(previousRotation(match.currentRotation))}
            >
              前へ
            </button>
            <button
              className="min-h-14 rounded-md border border-line bg-white font-bold tap-highlight"
              onClick={() => changeRotation(nextRotation(match.currentRotation))}
            >
              次へ
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {match.rotations.map((rotation) => (
              <button
                key={rotation.number}
                className={`min-h-12 rounded-md border font-bold tap-highlight ${
                  rotation.number === match.currentRotation
                    ? "border-court-700 bg-court-700 text-white"
                    : "border-line bg-white"
                }`}
                onClick={() => changeRotation(rotation.number)}
              >
                R{rotation.number}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-line p-4">
          <h2 className="mb-3 text-lg font-bold text-slate-900">現在の前衛・後衛</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {currentRotation.playerIds.map((playerId, index) => {
              const isFront = index >= 1 && index <= 3;
              return (
                <div
                  key={`${playerId}-${index}`}
                  className={`min-h-24 rounded-md border p-3 ${
                    isFront ? "border-emerald-200 bg-emerald-50" : "border-sky-200 bg-sky-50"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-500">{ROTATION_LABELS[index]}</div>
                  <div className="mt-2 text-lg font-black text-slate-900">
                    {playerLabel(playerMap.get(playerId))}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-600">
                    {isFront ? "前衛" : "後衛"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-line">
        <div className="grid grid-cols-[70px_1fr_82px_82px_82px] bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
          <span>ローテ</span>
          <span>並び</span>
          <span className="text-right">得点</span>
          <span className="text-right">失点</span>
          <span className="text-right">差</span>
        </div>
        {match.rotations.map((rotation) => (
          <button
            key={rotation.number}
            className={`grid w-full grid-cols-[70px_1fr_82px_82px_82px] items-center gap-2 border-t border-line px-3 py-3 text-left tap-highlight ${
              rotation.number === match.currentRotation ? "bg-court-50" : "bg-white"
            }`}
            onClick={() => changeRotation(rotation.number)}
          >
            <span className="text-lg font-black text-court-900">R{rotation.number}</span>
            <span className="truncate text-sm text-slate-700">
              {rotation.playerIds.map((id) => playerMap.get(id)?.number ?? "-").join(" - ")}
            </span>
            <span className="text-right font-bold">{rotation.pointsFor}</span>
            <span className="text-right font-bold">{rotation.pointsAgainst}</span>
            <span className="text-right font-bold">
              {rotation.pointsFor - rotation.pointsAgainst > 0 ? "+" : ""}
              {rotation.pointsFor - rotation.pointsAgainst}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
