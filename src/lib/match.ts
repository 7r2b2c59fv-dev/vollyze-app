import {
  Match,
  MatchStatus,
  PlayEvent,
  Player,
  Rotation,
  SetScore,
  TeamSide
} from "@/types/volleyball";

export const PLAY_TYPE_LABELS = {
  serve: "サーブ",
  attack: "アタック",
  block: "ブロック",
  reception: "レセプション",
  dig: "ディグ",
  set: "トス",
  error: "ミス",
  other: "その他"
} as const;

export const PLAY_RESULT_OPTIONS = {
  serve: ["エース", "効果", "継続", "ミス"],
  attack: ["決定", "効果", "継続", "ミス", "被ブロック"],
  block: ["決定", "ワンタッチ", "ミス"],
  reception: ["A", "B", "C", "ミス"],
  dig: ["成功", "継続", "ミス"],
  set: ["良い", "普通", "悪い", "ミス"],
  error: ["ネット", "アウト", "ローテミス", "その他ミス"],
  other: ["好プレー", "継続", "確認"]
} as const;

export const ROTATION_LABELS = [
  "後衛R / P1",
  "前衛R / P2",
  "前衛C / P3",
  "前衛L / P4",
  "後衛L / P5",
  "後衛C / P6"
];

export function uid(prefix = "id") {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function todayString() {
  return new Date().toISOString().slice(0, 10);
}

export function createEmptySets(setCount: number): SetScore[] {
  const now = new Date().toISOString();
  return Array.from({ length: setCount }, (_, index) => ({
    setNumber: index + 1,
    ourScore: 0,
    opponentScore: 0,
    completed: false,
    startedAt: now
  }));
}

export function playerLabel(player?: Player) {
  if (!player) return "未設定";
  return `#${player.number} ${player.name}`;
}

export function nextRotation(rotation: number) {
  return rotation === 6 ? 1 : rotation + 1;
}

export function previousRotation(rotation: number) {
  return rotation === 1 ? 6 : rotation - 1;
}

export function createRotations(serveOrder: string[]): Rotation[] {
  const normalized = serveOrder.slice(0, 6);

  return Array.from({ length: 6 }, (_, index) => {
    const shift = index;
    const playerIds = Array.from({ length: 6 }, (_position, positionIndex) => {
      return normalized[(positionIndex - shift + 6) % 6] ?? "";
    });

    return {
      number: (index + 1) as Rotation["number"],
      playerIds,
      frontRowIds: [playerIds[1], playerIds[2], playerIds[3]].filter(Boolean),
      backRowIds: [playerIds[0], playerIds[4], playerIds[5]].filter(Boolean),
      pointsFor: 0,
      pointsAgainst: 0,
      attackKills: 0,
      errors: 0
    };
  });
}

function setEndedAt(set: SetScore, timestamp: string): SetScore {
  return {
    ...set,
    completed: true,
    endedAt: timestamp
  };
}

function addRotationStat(
  rotations: Rotation[],
  rotationNumber: number,
  key: "pointsFor" | "pointsAgainst" | "attackKills" | "errors"
) {
  const rotation = rotations[rotationNumber - 1];
  if (!rotation) return;
  rotation[key] += 1;
}

function eventIsError(event: PlayEvent) {
  if (event.eventType !== "play") return false;
  return (
    event.result === "ミス" ||
    event.result === "被ブロック" ||
    event.result === "ネット" ||
    event.result === "アウト" ||
    event.result === "ローテミス" ||
    event.result === "その他ミス"
  );
}

export function rebuildMatch(source: Match): Match {
  const sets = createEmptySets(source.setCount);
  const rotations = createRotations(source.serveOrder);
  let currentSet = 1;
  let currentRotation = 1;
  let servingTeam: TeamSide = source.firstServe;
  let status: MatchStatus = source.status === "completed" ? "completed" : "inProgress";

  for (const event of source.events) {
    const eventSetNumber = Math.min(Math.max(event.setNumber, 1), source.setCount);
    const set = sets[eventSetNumber - 1];
    const eventRotation = Math.min(Math.max(event.rotationNumber, 1), 6);

    if (event.eventType === "score") {
      if (event.scoringTeam === "ours") {
        set.ourScore += 1;
        addRotationStat(rotations, eventRotation, "pointsFor");
      } else {
        set.opponentScore += 1;
        addRotationStat(rotations, eventRotation, "pointsAgainst");
      }

      if (event.scoringTeam !== servingTeam) {
        if (event.scoringTeam === "ours" && servingTeam === "opponent") {
          currentRotation = nextRotation(currentRotation);
        }
        servingTeam = event.scoringTeam;
      }
    }

    if (event.eventType === "play") {
      if (event.playType === "attack" && event.result === "決定") {
        addRotationStat(rotations, eventRotation, "attackKills");
      }
      if (eventIsError(event)) {
        addRotationStat(rotations, eventRotation, "errors");
      }
    }

    if (event.eventType === "rotationChange") {
      currentRotation = Math.min(Math.max(event.toRotation, 1), 6);
    }

    if (event.eventType === "serveChange") {
      servingTeam = event.toServingTeam;
    }

    if (event.eventType === "setEnd") {
      sets[eventSetNumber - 1] = setEndedAt(set, event.timestamp);
      currentSet = Math.min(eventSetNumber + 1, source.setCount);
      currentRotation = 1;
      servingTeam = source.firstServe === "ours" ? "opponent" : "ours";
    }
  }

  const completedSets = sets.filter((set) => set.completed).length;
  if (completedSets >= source.setCount) {
    status = "completed";
    currentSet = source.setCount;
  }

  return {
    ...source,
    sets,
    rotations,
    currentSet,
    currentRotation,
    servingTeam,
    status,
    updatedAt: new Date().toISOString()
  };
}

export function addEvent(match: Match, event: PlayEvent) {
  return rebuildMatch({
    ...match,
    events: [...match.events, event],
    status: "inProgress"
  });
}

export function undoLastEvent(match: Match) {
  if (match.events.length === 0) return match;

  return rebuildMatch({
    ...match,
    events: match.events.slice(0, -1)
  });
}

export function undoLastScore(match: Match) {
  const targetIndex = [...match.events]
    .reverse()
    .findIndex((event) => event.eventType === "score");

  if (targetIndex < 0) return match;

  const indexFromStart = match.events.length - 1 - targetIndex;
  return rebuildMatch({
    ...match,
    events: match.events.filter((_event, index) => index !== indexFromStart)
  });
}

export function createEventBase(match: Match) {
  return {
    id: uid("event"),
    matchId: match.id,
    timestamp: new Date().toISOString(),
    setNumber: match.currentSet,
    rotationNumber: match.currentRotation
  };
}
