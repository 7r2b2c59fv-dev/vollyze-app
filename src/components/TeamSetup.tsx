"use client";

import { useMemo, useState } from "react";
import { POSITIONS, Player, Team } from "@/types/volleyball";
import { uid } from "@/lib/match";

interface TeamSetupProps {
  team: Team;
  onChange: (team: Team) => void;
}

const emptyPlayer: Omit<Player, "id"> = {
  number: "",
  name: "",
  position: "OH",
  note: ""
};

export function TeamSetup({ team, onChange }: TeamSetupProps) {
  const [draft, setDraft] = useState(emptyPlayer);

  const sortedPlayers = useMemo(() => {
    return [...team.players].sort((a, b) => {
      const numberA = Number(a.number);
      const numberB = Number(b.number);
      if (Number.isNaN(numberA) || Number.isNaN(numberB)) {
        return a.number.localeCompare(b.number, "ja");
      }
      return numberA - numberB;
    });
  }, [team.players]);

  function updateTeamName(name: string) {
    onChange({
      ...team,
      name,
      updatedAt: new Date().toISOString()
    });
  }

  function addPlayer() {
    if (!draft.number.trim() || !draft.name.trim()) return;

    onChange({
      ...team,
      players: [
        ...team.players,
        {
          id: uid("player"),
          number: draft.number.trim(),
          name: draft.name.trim(),
          position: draft.position,
          note: draft.note.trim()
        }
      ],
      updatedAt: new Date().toISOString()
    });
    setDraft(emptyPlayer);
  }

  function updatePlayer(playerId: string, patch: Partial<Player>) {
    onChange({
      ...team,
      players: team.players.map((player) =>
        player.id === playerId ? { ...player, ...patch } : player
      ),
      updatedAt: new Date().toISOString()
    });
  }

  function removePlayer(playerId: string) {
    onChange({
      ...team,
      players: team.players.filter((player) => player.id !== playerId),
      updatedAt: new Date().toISOString()
    });
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">チーム・選手登録</h1>
        <p className="text-sm text-slate-600">
          部内MVP用の選手名簿です。試合作成・記録・集計はここに登録した選手を使います。
        </p>
      </div>

      <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
        自チーム名
        <input
          className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
          value={team.name}
          onChange={(event) => updateTeamName(event.target.value)}
          placeholder="例：青葉大学"
        />
      </label>

      <div className="rounded-md border border-line bg-court-50 p-4">
        <h2 className="mb-3 text-lg font-bold text-slate-900">選手を追加</h2>
        <div className="grid gap-3 md:grid-cols-[110px_1fr_130px_1.4fr_auto]">
          <input
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            inputMode="numeric"
            value={draft.number}
            onChange={(event) => setDraft({ ...draft, number: event.target.value })}
            placeholder="背番号"
          />
          <input
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            placeholder="名前"
          />
          <select
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            value={draft.position}
            onChange={(event) =>
              setDraft({ ...draft, position: event.target.value as Player["position"] })
            }
          >
            {POSITIONS.map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>
          <input
            className="h-12 rounded-md border border-line px-3 text-base outline-none focus:border-court-700"
            value={draft.note}
            onChange={(event) => setDraft({ ...draft, note: event.target.value })}
            placeholder="備考"
          />
          <button
            className="min-h-12 rounded-md bg-court-700 px-5 font-bold text-white tap-highlight disabled:bg-slate-300"
            onClick={addPlayer}
            disabled={!draft.number.trim() || !draft.name.trim()}
          >
            追加
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-line">
        <div className="grid grid-cols-[72px_1fr_86px_1fr_72px] bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
          <span>背番号</span>
          <span>名前</span>
          <span>位置</span>
          <span>備考</span>
          <span className="text-right">操作</span>
        </div>
        {sortedPlayers.length === 0 ? (
          <div className="px-4 py-8 text-center text-slate-500">
            まだ選手が登録されていません。
          </div>
        ) : (
          sortedPlayers.map((player) => (
            <div
              key={player.id}
              className="grid grid-cols-[72px_1fr_86px_1fr_72px] gap-2 border-t border-line px-3 py-3"
            >
              <input
                className="h-11 min-w-0 rounded-md border border-line px-2 outline-none focus:border-court-700"
                inputMode="numeric"
                value={player.number}
                onChange={(event) => updatePlayer(player.id, { number: event.target.value })}
              />
              <input
                className="h-11 min-w-0 rounded-md border border-line px-2 outline-none focus:border-court-700"
                value={player.name}
                onChange={(event) => updatePlayer(player.id, { name: event.target.value })}
              />
              <select
                className="h-11 min-w-0 rounded-md border border-line px-2 outline-none focus:border-court-700"
                value={player.position}
                onChange={(event) =>
                  updatePlayer(player.id, { position: event.target.value as Player["position"] })
                }
              >
                {POSITIONS.map((position) => (
                  <option key={position} value={position}>
                    {position}
                  </option>
                ))}
              </select>
              <input
                className="h-11 min-w-0 rounded-md border border-line px-2 outline-none focus:border-court-700"
                value={player.note}
                onChange={(event) => updatePlayer(player.id, { note: event.target.value })}
              />
              <button
                className="h-11 rounded-md border border-red-200 bg-white text-sm font-bold text-red-600 tap-highlight"
                onClick={() => removePlayer(player.id)}
              >
                削除
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
