import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Calculator, Info, RotateCcw, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, GameResult } from './types';

const K_FACTORS = [
  { value: 40, label: 'K=40 (New player / Under 18 & < 2300)' },
  { value: 20, label: 'K=20 (Rating < 2400)' },
  { value: 10, label: 'K=10 (Rating reached 2400+)' },
];

export default function App() {
  const [initialRating, setInitialRating] = useState<number>(1500);
  const [kFactor, setKFactor] = useState<number>(40);
  const [games, setGames] = useState<Game[]>([
    { id: crypto.randomUUID(), opponentRating: 1500, result: GameResult.DRAW },
  ]);

  const addGame = () => {
    setGames([
      ...games,
      { id: crypto.randomUUID(), opponentRating: 1500, result: GameResult.DRAW },
    ]);
  };

  const removeGame = (id: string) => {
    if (games.length > 1) {
      setGames(games.filter((g) => g.id !== id));
    }
  };

  const updateGame = (id: string, updates: Partial<Game>) => {
    setGames(games.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  };

  const calculation = useMemo(() => {
    let totalExpectedScore = 0;
    let totalActualScore = 0;

    const gameDetails = games.map((game) => {
      // FIDE Rule: A difference in rating of more than 400 points shall be counted as 400.
      let diff = game.opponentRating - initialRating;
      if (diff > 400) diff = 400;
      if (diff < -400) diff = -400;

      const expectedScore = 1 / (1 + Math.pow(10, diff / 400));
      const actualScore = game.result;
      const change = kFactor * (actualScore - expectedScore);

      totalExpectedScore += expectedScore;
      totalActualScore += actualScore;

      return {
        ...game,
        expectedScore,
        change,
      };
    });

    const totalChange = kFactor * (totalActualScore - totalExpectedScore);
    const newRating = initialRating + totalChange;

    return {
      gameDetails,
      totalChange,
      newRating,
      totalActualScore,
      totalExpectedScore,
    };
  }, [initialRating, kFactor, games]);

  const reset = () => {
    setInitialRating(1500);
    setKFactor(40);
    setGames([{ id: crypto.randomUUID(), opponentRating: 1500, result: GameResult.DRAW }]);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-slate-900 mb-2">
              FIDE Rating <span className="font-semibold">Calculator</span>
            </h1>
            <p className="text-slate-500 text-sm max-w-md">
              Calculate your rating change according to official FIDE regulations.
            </p>
          </div>
          <button
            onClick={reset}
            className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-wider"
          >
            <RotateCcw size={14} />
            Reset All
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <Info size={14} />
                Player Profile
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600 ml-1">Your Current Rating</label>
                  <input
                    type="number"
                    value={initialRating}
                    onChange={(e) => setInitialRating(Number(e.target.value))}
                    className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-slate-200 transition-all text-lg font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600 ml-1">K-Factor</label>
                  <select
                    value={kFactor}
                    onChange={(e) => setKFactor(Number(e.target.value))}
                    className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-slate-200 transition-all text-sm font-medium appearance-none"
                  >
                    {K_FACTORS.map((k) => (
                      <option key={k.value} value={k.value}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Calculator size={14} />
                  Games Played
                </h2>
                <button
                  onClick={addGame}
                  className="bg-slate-900 text-white rounded-full p-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {games.map((game, index) => (
                    <motion.div
                      key={game.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group relative bg-slate-50 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 border border-transparent hover:border-slate-200 transition-all"
                    >
                      <div className="flex-shrink-0 w-8 h-8 bg-white rounded-full flex items-center justify-center text-xs font-bold text-slate-400 border border-slate-100">
                        {index + 1}
                      </div>
                      
                      <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-400 ml-1">Opponent Rating</label>
                          <input
                            type="number"
                            value={game.opponentRating}
                            onChange={(e) => updateGame(game.id, { opponentRating: Number(e.target.value) })}
                            className="w-full bg-white border-none rounded-xl px-3 py-2 focus:ring-2 focus:ring-slate-200 transition-all text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-400 ml-1">Result</label>
                          <div className="flex bg-white rounded-xl p-1 gap-1">
                            {[
                              { label: 'Win', value: GameResult.WIN },
                              { label: 'Draw', value: GameResult.DRAW },
                              { label: 'Loss', value: GameResult.LOSS },
                            ].map((res) => (
                              <button
                                key={res.label}
                                onClick={() => updateGame(game.id, { result: res.value })}
                                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                  game.result === res.value
                                    ? 'bg-slate-900 text-white shadow-md'
                                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {res.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => removeGame(game.id)}
                        disabled={games.length <= 1}
                        className={`p-2 rounded-xl transition-colors ${
                          games.length <= 1 
                            ? 'text-slate-200 cursor-not-allowed' 
                            : 'text-slate-300 hover:text-red-500 hover:bg-red-50'
                        }`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <section className="bg-slate-900 text-white rounded-3xl p-8 shadow-2xl shadow-slate-300 sticky top-8">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-8">Summary</h2>
              
              <div className="space-y-8">
                <div>
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">Total Change</p>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-5xl font-light ${calculation.totalChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {calculation.totalChange >= 0 ? '+' : ''}
                      {calculation.totalChange.toFixed(1)}
                    </span>
                    <span className="text-slate-500 text-sm">points</span>
                  </div>
                </div>

                <div className="h-px bg-white/10" />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">New Rating</p>
                    <p className="text-2xl font-medium">{Math.round(calculation.newRating)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Total Score</p>
                    <p className="text-2xl font-medium">{calculation.totalActualScore} / {games.length}</p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Expected Score</span>
                    <span className="font-mono">{calculation.totalExpectedScore.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Games Count</span>
                    <span className="font-mono">{games.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">K-Factor Used</span>
                    <span className="font-mono">{kFactor}</span>
                  </div>
                </div>

                <div className="pt-4">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 bg-slate-800/50 p-3 rounded-xl border border-white/5">
                    <Info size={12} className="flex-shrink-0" />
                    <p>Calculations follow FIDE Handbook B.02 regulations, including the 400-point difference rule.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Detailed Breakdown */}
            <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">Breakdown</h2>
              <div className="space-y-3">
                {calculation.gameDetails.map((game, idx) => (
                  <div key={game.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700">vs {game.opponentRating}</p>
                        <p className="text-[10px] text-slate-400">Exp: {game.expectedScore.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className={`text-xs font-bold ${game.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {game.change >= 0 ? '+' : ''}{game.change.toFixed(1)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <footer className="mt-12 text-center text-slate-400 text-xs pb-8">
          <p>© {new Date().getFullYear()} FIDE Rating Calculator • Designed for Chess Players</p>
        </footer>
      </div>
    </div>
  );
}
