"use client";

import { Match, Player } from "@/types/volleyball";
import { exportMatchCsv, getPlayerStats, getRotationStats, getSetStats } from "@/lib/stats";

interface AnalyticsViewProps {
  match: Match | null;
  players: Player[];
}

export function AnalyticsView({ match, players }: AnalyticsViewProps) {
  const playerStats = getPlayerStats(players, match);
  const setStats = getSetStats(match);
  const rotationStats = getRotationStats(match);

  if (!match) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-10 text-center text-slate-500">
        集計する試合を作成または履歴から開いてください。
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">集計・分析</h1>
          <p className="text-sm text-slate-600">
            {match.date} {match.ourTeamName} vs {match.opponentTeamName}
          </p>
        </div>
        <button
          className="min-h-12 rounded-md bg-court-700 px-5 font-bold text-white tap-highlight"
          onClick={() => exportMatchCsv(match, players)}
        >
          CSV出力
        </button>
      </div>

      <div className="rounded-md border border-line p-4">
        <h2 className="mb-3 text-lg font-bold text-slate-900">MVPスコアランキング</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {playerStats.slice(0, 3).map((row, index) => (
            <div key={row.playerId} className="rounded-md border border-line bg-court-50 p-4">
              <div className="text-sm font-bold text-slate-500">{index + 1}位</div>
              <div className="mt-1 text-xl font-black text-slate-900">
                #{row.number} {row.name}
              </div>
              <div className="mt-2 text-4xl font-black text-court-900">{row.mvpScore}</div>
              <div className="text-sm font-bold text-slate-500">MVPスコア</div>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-line">
        <table className="min-w-[1120px] w-full border-collapse text-sm">
          <thead className="bg-slate-100 text-left text-xs text-slate-600">
            <tr>
              <th className="px-3 py-2">選手</th>
              <th className="px-3 py-2 text-right">総得点</th>
              <th className="px-3 py-2 text-right">Atk決定</th>
              <th className="px-3 py-2 text-right">Atk打数</th>
              <th className="px-3 py-2 text-right">Atkミス</th>
              <th className="px-3 py-2 text-right">被BLK</th>
              <th className="px-3 py-2 text-right">決定率</th>
              <th className="px-3 py-2 text-right">効果率</th>
              <th className="px-3 py-2 text-right">Srv本数</th>
              <th className="px-3 py-2 text-right">Ace</th>
              <th className="px-3 py-2 text-right">効果</th>
              <th className="px-3 py-2 text-right">Srvミス</th>
              <th className="px-3 py-2 text-right">Srv効果率</th>
              <th className="px-3 py-2 text-right">BLK得点</th>
              <th className="px-3 py-2 text-right">Rec A</th>
              <th className="px-3 py-2 text-right">Rec B</th>
              <th className="px-3 py-2 text-right">Rec C</th>
              <th className="px-3 py-2 text-right">Recミス</th>
              <th className="px-3 py-2 text-right">A率</th>
              <th className="px-3 py-2 text-right">Dig成功</th>
              <th className="px-3 py-2 text-right">ミス計</th>
              <th className="px-3 py-2 text-right">MVP</th>
            </tr>
          </thead>
          <tbody>
            {playerStats.map((row) => (
              <tr key={row.playerId} className="border-t border-line">
                <td className="px-3 py-3 font-bold">
                  #{row.number} {row.name}
                  <span className="ml-2 text-xs text-slate-500">{row.position}</span>
                </td>
                <td className="px-3 py-3 text-right">{row.totalPoints}</td>
                <td className="px-3 py-3 text-right">{row.attackKills}</td>
                <td className="px-3 py-3 text-right">{row.attackAttempts}</td>
                <td className="px-3 py-3 text-right">{row.attackErrors}</td>
                <td className="px-3 py-3 text-right">{row.blocked}</td>
                <td className="px-3 py-3 text-right">{row.attackKillRate}%</td>
                <td className="px-3 py-3 text-right">{row.attackEfficiency}%</td>
                <td className="px-3 py-3 text-right">{row.serveAttempts}</td>
                <td className="px-3 py-3 text-right">{row.serveAces}</td>
                <td className="px-3 py-3 text-right">{row.serveEffects}</td>
                <td className="px-3 py-3 text-right">{row.serveErrors}</td>
                <td className="px-3 py-3 text-right">{row.serveEfficiency}%</td>
                <td className="px-3 py-3 text-right">{row.blockPoints}</td>
                <td className="px-3 py-3 text-right">{row.receptionA}</td>
                <td className="px-3 py-3 text-right">{row.receptionB}</td>
                <td className="px-3 py-3 text-right">{row.receptionC}</td>
                <td className="px-3 py-3 text-right">{row.receptionErrors}</td>
                <td className="px-3 py-3 text-right">{row.receptionARate}%</td>
                <td className="px-3 py-3 text-right">{row.digSuccess}</td>
                <td className="px-3 py-3 text-right">{row.totalErrors}</td>
                <td className="px-3 py-3 text-right font-black">{row.mvpScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="overflow-hidden rounded-md border border-line">
          <div className="bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
            セット別
          </div>
          <div className="grid grid-cols-[48px_58px_58px_1fr_48px] gap-1 px-3 py-2 text-xs font-bold text-slate-500">
            <span>Set</span>
            <span className="text-right">得点</span>
            <span className="text-right">失点</span>
            <span>主な得点源</span>
            <span className="text-right">ミス</span>
          </div>
          {setStats.map((row) => (
            <div
              key={row.setNumber}
              className="grid grid-cols-[48px_58px_58px_1fr_48px] gap-1 border-t border-line px-3 py-3 text-sm"
            >
              <span className="font-bold">S{row.setNumber}</span>
              <span className="text-right">{row.pointsFor}</span>
              <span className="text-right">{row.pointsAgainst}</span>
              <span className="truncate">{row.mainSource}</span>
              <span className="text-right">{row.errors}</span>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-md border border-line">
          <div className="bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
            ローテ別
          </div>
          <div className="grid grid-cols-[38px_54px_54px_46px_72px_46px] gap-1 px-3 py-2 text-xs font-bold text-slate-500 sm:grid-cols-[52px_1fr_1fr_1fr_1fr_1fr]">
            <span>R</span>
            <span className="text-right">得点</span>
            <span className="text-right">失点</span>
            <span className="text-right">差</span>
            <span className="text-right">Atk決定</span>
            <span className="text-right">ミス</span>
          </div>
          {rotationStats.map((row) => (
            <div
              key={row.number}
              className="grid grid-cols-[38px_54px_54px_46px_72px_46px] gap-1 border-t border-line px-3 py-3 text-sm sm:grid-cols-[52px_1fr_1fr_1fr_1fr_1fr]"
            >
              <span className="font-bold">R{row.number}</span>
              <span className="text-right">{row.pointsFor}</span>
              <span className="text-right">{row.pointsAgainst}</span>
              <span className="text-right">
                {row.pointDiff > 0 ? "+" : ""}
                {row.pointDiff}
              </span>
              <span className="text-right">{row.attackKills}</span>
              <span className="text-right">{row.errors}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
