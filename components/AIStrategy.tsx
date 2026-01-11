import React, { useState } from 'react';
import { generateEsportsStrategy } from '../services/geminiService';
import { Button } from './Button';
import { Bot, Zap, Shield, Crosshair, AlertTriangle } from 'lucide-react';

export const AIStrategy: React.FC = () => {
  const [game, setGame] = useState('');
  const [rank, setRank] = useState('');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!game || !query) return;

    setLoading(true);
    setResult(null);

    const response = await generateEsportsStrategy({
      game,
      rank: rank || "Unranked",
      query
    });

    setResult(response);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-esports-secondary/20 rounded-full mb-4">
          <Bot className="w-8 h-8 text-esports-secondary" />
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
          MetaShift <span className="text-transparent bg-clip-text bg-gradient-to-r from-esports-secondary to-pink-500">AI Coach</span>
        </h2>
        <p className="text-esports-muted max-w-2xl mx-auto text-lg">
          Stuck in Elo hell? Need a specific counter-strat? Ask our AI analyst powered by Gemini 3 Flash.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Input Form */}
        <div className="bg-esports-card border border-slate-700 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-esports-secondary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            
          <form onSubmit={handleGenerate} className="space-y-6 relative z-10">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Game Title</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Crosshair size={18} className="text-slate-500" />
                </div>
                <input
                  type="text"
                  value={game}
                  onChange={(e) => setGame(e.target.value)}
                  placeholder="e.g. Valorant, League of Legends, CS2"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-esports-secondary focus:border-transparent transition-all placeholder-slate-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Current Rank / Skill Level</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Shield size={18} className="text-slate-500" />
                </div>
                <input
                  type="text"
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  placeholder="e.g. Diamond 2, Global Elite, Ancient"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-esports-secondary focus:border-transparent transition-all placeholder-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Your Question</label>
              <div className="relative">
                 <div className="absolute top-3 left-3 pointer-events-none">
                  <AlertTriangle size={18} className="text-slate-500" />
                </div>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. How do I counter a split push on Top Lane as Ornn against Fiora?"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-esports-secondary focus:border-transparent transition-all placeholder-slate-600 min-h-[120px]"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              variant="secondary" 
              className="w-full"
              disabled={loading}
              icon={loading ? <Zap className="animate-pulse" /> : <Zap />}
            >
              {loading ? 'Analyzing Replays...' : 'Generate Strategy'}
            </Button>
          </form>
        </div>

        {/* Output Display */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-full min-h-[400px] flex flex-col relative overflow-hidden">
          {/* Decorative Grid Background */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
          
          {result ? (
            <div className="relative z-10 animate-fade-in-up">
              <div className="flex items-center mb-4">
                <div className="w-2 h-8 bg-esports-secondary rounded-full mr-3"></div>
                <h3 className="text-xl font-bold text-white">Coach Analysis</h3>
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-slate-300 whitespace-pre-line">
                {result}
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center text-slate-500 relative z-10 opacity-60">
              <Bot size={64} className="mb-4 text-slate-700" />
              <p className="text-lg font-medium">Ready for tactical input</p>
              <p className="text-sm">Fill out the form to receive pro-level guidance.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};