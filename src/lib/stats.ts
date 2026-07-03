import {
  Match,
  Player,
  PlayerStats,
  PlayRecordEvent,
  RotationStats,
  SetStats
} from "@/types/volleyball";
import { PLAY_TYPE_LABELS } from "@/lib/match";

function pct(numerator: number, denominator: number) {
  if (denominator === 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function emptyPlayerStats(player: Player): PlayerStats {
  return {
    playerId: player.id,
    number: player.number,
    name: player.name,
    position: player.position,
    totalPoints: 0,
    attackKills: 0,
    attackAttempts: 0,
    attackErrors: 0,
    blocked: 0,
    attackKillRate: 0,
    attackEfficiency: 0,
    serveAttempts: 0,
    serveAces: 0,
    serveEffects: 0,
    serveErrors: 0,
    serveEfficiency: 0,
    blockPoints: 0,
    receptionA: 0,
    receptionB: 0,
    receptionC: 0,
    receptionErrors: 0,
    receptionAttempts: 0,
    receptionARate: 0,
    digSuccess: 0,
    totalErrors: 0,
    mvpScore: 0
  };
}

function isErrorLike(event: PlayRecordEvent) {
  return (
    event.result === "ミス" ||
    event.result === "被ブロック" ||
    event.result === "ネット" ||
    event.result === "アウト" ||
    event.result === "ローテミス" ||
    event.result === "その他ミス"
  );
}

export function getPlayerStats(players: Player[], match?: Match | null) {
  const stats = new Map(players.map((player) => [player.id, emptyPlayerStats(player)]));

  for (const event of match?.events ?? []) {
    if (event.eventType !== "play") continue;
    const row = stats.get(event.playerId);
    if (!row) continue;

    if (event.playType === "attack") {
      row.attackAttempts += 1;
      if (event.result === "決定") {
        row.attackKills += 1;
        row.totalPoints += 1;
        row.mvpScore += 3;
      }
      if (event.result === "ミス") {
        row.attackErrors += 1;
        row.totalErrors += 1;
        row.mvpScore -= 2;
      }
      if (event.result === "被ブロック") {
        row.blocked += 1;
        row.totalErrors += 1;
        row.mvpScore -= 1;
      }
    }

    if (event.playType === "serve") {
      row.serveAttempts += 1;
      if (event.result === "エース") {
        row.serveAces += 1;
        row.totalPoints += 1;
        row.mvpScore += 3;
      }
      if (event.result === "効果") {
        row.serveEffects += 1;
        row.mvpScore += 1;
      }
      if (event.result === "ミス") {
        row.serveErrors += 1;
        row.totalErrors += 1;
        row.mvpScore -= 2;
      }
    }

    if (event.playType === "block") {
      if (event.result === "決定") {
        row.blockPoints += 1;
        row.totalPoints += 1;
        row.mvpScore += 3;
      }
      if (event.result === "ミス") {
        row.totalErrors += 1;
        row.mvpScore -= 2;
      }
    }

    if (event.playType === "reception") {
      row.receptionAttempts += 1;
      if (event.result === "A") {
        row.receptionA += 1;
        row.mvpScore += 2;
      }
      if (event.result === "B") row.receptionB += 1;
      if (event.result === "C") row.receptionC += 1;
      if (event.result === "ミス") {
        row.receptionErrors += 1;
        row.totalErrors += 1;
        row.mvpScore -= 2;
      }
    }

    if (event.playType === "dig") {
      if (event.result === "成功") {
        row.digSuccess += 1;
        row.mvpScore += 1;
      }
      if (event.result === "ミス") {
        row.totalErrors += 1;
        row.mvpScore -= 2;
      }
    }

    if (event.playType === "set" && event.result === "ミス") {
      row.totalErrors += 1;
      row.mvpScore -= 2;
    }

    if (event.playType === "error" || (event.playType === "other" && isErrorLike(event))) {
      row.totalErrors += 1;
      row.mvpScore -= 2;
    }
  }

  for (const row of stats.values()) {
    row.attackKillRate = pct(row.attackKills, row.attackAttempts);
    row.attackEfficiency = pct(
      row.attackKills - row.attackErrors - row.blocked,
      row.attackAttempts
    );
    row.serveEfficiency = pct(
      row.serveAces + row.serveEffects - row.serveErrors,
      row.serveAttempts
    );
    row.receptionARate = pct(row.receptionA, row.receptionAttempts);
  }

  return [...stats.values()].sort((a, b) => b.mvpScore - a.mvpScore);
}

export function getSetStats(match?: Match | null): SetStats[] {
  if (!match) return [];

  return match.sets.map((set) => {
    const sourceCount = new Map<string, number>();
    let errors = 0;

    for (const event of match.events) {
      if (event.eventType !== "play" || event.setNumber !== set.setNumber) continue;

      if (
        (event.playType === "attack" && event.result === "決定") ||
        (event.playType === "serve" && event.result === "エース") ||
        (event.playType === "block" && event.result === "決定")
      ) {
        const label = PLAY_TYPE_LABELS[event.playType];
        sourceCount.set(label, (sourceCount.get(label) ?? 0) + 1);
      }

      if (isErrorLike(event)) errors += 1;
    }

    const mainSource =
      [...sourceCount.entries()].sort((a, b) => b[1] - a[1])[0]?.join(" ") ?? "未記録";

    return {
      setNumber: set.setNumber,
      pointsFor: set.ourScore,
      pointsAgainst: set.opponentScore,
      mainSource,
      errors
    };
  });
}

export function getRotationStats(match?: Match | null): RotationStats[] {
  if (!match) return [];

  return match.rotations.map((rotation) => ({
    number: rotation.number,
    pointsFor: rotation.pointsFor,
    pointsAgainst: rotation.pointsAgainst,
    pointDiff: rotation.pointsFor - rotation.pointsAgainst,
    attackKills: rotation.attackKills,
    errors: rotation.errors
  }));
}

export function exportMatchCsv(match: Match, players: Player[]) {
  const playerStats = getPlayerStats(players, match);
  const setStats = getSetStats(match);
  const rotationStats = getRotationStats(match);
  const playerMap = new Map(players.map((player) => [player.id, player]));

  const rows: string[][] = [
    ["試合", match.date, match.ourTeamName, "vs", match.opponentTeamName],
    [],
    [
      "選手",
      "総得点",
      "アタック決定",
      "アタック打数",
      "アタックミス",
      "被ブロック",
      "アタック決定率",
      "アタック効果率",
      "サーブ本数",
      "サーブエース",
      "サーブ効果",
      "サーブミス",
      "サーブ効果率",
      "ブロック得点",
      "レセプションA",
      "レセプションB",
      "レセプションC",
      "レセプションミス",
      "ディグ成功",
      "ミス合計",
      "MVPスコア"
    ],
    ...playerStats.map((row) => [
      `#${row.number} ${row.name}`,
      row.totalPoints,
      row.attackKills,
      row.attackAttempts,
      row.attackErrors,
      row.blocked,
      row.attackKillRate,
      row.attackEfficiency,
      row.serveAttempts,
      row.serveAces,
      row.serveEffects,
      row.serveErrors,
      row.serveEfficiency,
      row.blockPoints,
      row.receptionA,
      row.receptionB,
      row.receptionC,
      row.receptionErrors,
      row.digSuccess,
      row.totalErrors,
      row.mvpScore
    ].map(String)),
    [],
    ["セット", "得点", "失点", "主な得点源", "ミス数"],
    ...setStats.map((row) =>
      [
        row.setNumber,
        row.pointsFor,
        row.pointsAgainst,
        row.mainSource,
        row.errors
      ].map(String)
    ),
    [],
    ["ローテ", "得点", "失点", "得失点差", "アタック決定", "ミス数"],
    ...rotationStats.map((row) =>
      [
        row.number,
        row.pointsFor,
        row.pointsAgainst,
        row.pointDiff,
        row.attackKills,
        row.errors
      ].map(String)
    ),
    [],
    ["イベント時刻", "セット", "ローテ", "種別", "選手", "結果/内容"],
    ...match.events.map((event) => {
      const player =
        event.eventType === "play" ? playerMap.get(event.playerId) : undefined;
      const eventName =
        event.eventType === "play"
          ? PLAY_TYPE_LABELS[event.playType]
          : event.eventType === "score"
            ? "得点"
            : event.eventType === "timeout"
              ? "タイムアウト"
              : event.eventType === "substitution"
                ? "選手交代"
                : event.eventType === "setEnd"
                  ? "セット終了"
                  : event.eventType === "rotationChange"
                    ? "ローテ変更"
                    : "サーブ権変更";
      const detail =
        event.eventType === "play"
          ? event.result
          : event.eventType === "score"
            ? event.scoringTeam === "ours"
              ? "自チーム"
              : "相手"
            : event.eventType === "timeout"
              ? event.team === "ours"
                ? "自チーム"
                : "相手"
              : event.eventType === "substitution"
                ? `${playerMap.get(event.playerOutId)?.name ?? "不明"} -> ${
                    playerMap.get(event.playerInId)?.name ?? "不明"
                  }`
                : event.eventType === "rotationChange"
                  ? `${event.fromRotation} -> ${event.toRotation}`
                  : event.eventType === "serveChange"
                    ? event.toServingTeam === "ours"
                      ? "自チーム"
                      : "相手"
                    : "";

      return [
        event.timestamp,
        event.setNumber,
        event.rotationNumber,
        eventName,
        player ? `#${player.number} ${player.name}` : "",
        detail
      ].map(String);
    })
  ];

  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const value = String(cell ?? "");
          return `"${value.replaceAll("\"", "\"\"")}"`;
        })
        .join(",")
    )
    .join("\n");

  const blob = new Blob([`\uFEFF${csv}`], {
    type: "text/csv;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `volleyball-${match.date}-${match.opponentTeamName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
