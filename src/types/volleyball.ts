export const POSITIONS = ["OH", "MB", "S", "OP", "L", "その他"] as const;

export type Position = (typeof POSITIONS)[number];

export type PlayType =
  | "serve"
  | "attack"
  | "block"
  | "reception"
  | "dig"
  | "set"
  | "error"
  | "other";

export type PlayResult =
  | "エース"
  | "効果"
  | "継続"
  | "ミス"
  | "決定"
  | "被ブロック"
  | "ワンタッチ"
  | "A"
  | "B"
  | "C"
  | "成功"
  | "良い"
  | "普通"
  | "悪い"
  | "ネット"
  | "アウト"
  | "ローテミス"
  | "その他ミス"
  | "好プレー"
  | "確認";

export type TeamSide = "ours" | "opponent";
export type MatchStatus = "draft" | "inProgress" | "completed";

export interface Player {
  id: string;
  number: string;
  name: string;
  position: Position;
  note: string;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  createdAt: string;
  updatedAt: string;
}

export interface SetScore {
  setNumber: number;
  ourScore: number;
  opponentScore: number;
  completed: boolean;
  startedAt: string;
  endedAt?: string;
}

export interface Rotation {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  playerIds: string[];
  frontRowIds: string[];
  backRowIds: string[];
  pointsFor: number;
  pointsAgainst: number;
  attackKills: number;
  errors: number;
}

export interface BaseEvent {
  id: string;
  matchId: string;
  timestamp: string;
  setNumber: number;
  rotationNumber: number;
}

export interface PlayRecordEvent extends BaseEvent {
  eventType: "play";
  playerId: string;
  playType: PlayType;
  result: PlayResult;
  note?: string;
}

export interface ScoreEvent extends BaseEvent {
  eventType: "score";
  scoringTeam: TeamSide;
}

export interface TimeoutEvent extends BaseEvent {
  eventType: "timeout";
  team: TeamSide;
}

export interface SubstitutionEvent extends BaseEvent {
  eventType: "substitution";
  playerOutId: string;
  playerInId: string;
}

export interface SetEndEvent extends BaseEvent {
  eventType: "setEnd";
}

export interface RotationChangeEvent extends BaseEvent {
  eventType: "rotationChange";
  fromRotation: number;
  toRotation: number;
}

export interface ServeChangeEvent extends BaseEvent {
  eventType: "serveChange";
  toServingTeam: TeamSide;
}

export type PlayEvent =
  | PlayRecordEvent
  | ScoreEvent
  | TimeoutEvent
  | SubstitutionEvent
  | SetEndEvent
  | RotationChangeEvent
  | ServeChangeEvent;

export interface Match {
  id: string;
  date: string;
  opponentName: string;
  setCount: number;
  ourTeamName: string;
  opponentTeamName: string;
  startingPlayerIds: string[];
  liberoId?: string;
  serveOrder: string[];
  firstServe: TeamSide;
  servingTeam: TeamSide;
  currentSet: number;
  currentRotation: number;
  sets: SetScore[];
  rotations: Rotation[];
  events: PlayEvent[];
  status: MatchStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PlayerStats {
  playerId: string;
  number: string;
  name: string;
  position: Position;
  totalPoints: number;
  attackKills: number;
  attackAttempts: number;
  attackErrors: number;
  blocked: number;
  attackKillRate: number;
  attackEfficiency: number;
  serveAttempts: number;
  serveAces: number;
  serveEffects: number;
  serveErrors: number;
  serveEfficiency: number;
  blockPoints: number;
  receptionA: number;
  receptionB: number;
  receptionC: number;
  receptionErrors: number;
  receptionAttempts: number;
  receptionARate: number;
  digSuccess: number;
  totalErrors: number;
  mvpScore: number;
}

export interface SetStats {
  setNumber: number;
  pointsFor: number;
  pointsAgainst: number;
  mainSource: string;
  errors: number;
}

export interface RotationStats {
  number: number;
  pointsFor: number;
  pointsAgainst: number;
  pointDiff: number;
  attackKills: number;
  errors: number;
}
