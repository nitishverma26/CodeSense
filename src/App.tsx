/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { 
  Code2, 
  Play, 
  HelpCircle, 
  Info, 
  Zap, 
  Clock, 
  ChevronRight,
  RotateCcw,
  BookOpen,
  MessageSquareText,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeCode, AnalysisResult, SUPPORTED_LANGUAGES } from './lib/parser';
import { cn } from './lib/utils';

const DEFAULT_CODE = `function calculateSum(numbers) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] > 0) {
      total += numbers[i];
    }
  }
  return total;
}`;

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [beginnerMode, setBeginnerMode] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('Auto-detect');

  const handleExplain = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const analysis = analyzeCode(code, selectedLanguage);
      setResult(analysis);
      setIsAnalyzing(false);
    }, 600);
  };

  useEffect(() => {
    handleExplain();
  }, [selectedLanguage]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans flex flex-col selection:bg-indigo-500/30 overflow-hidden">
      {/* Header Navigation */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center">
            CodeSense <span className="text-indigo-400 font-normal text-sm ml-2">v1.0</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex bg-slate-800 rounded-full p-1 border border-slate-700/50 shadow-inner">
            <button 
              onClick={() => setBeginnerMode(true)}
              className={cn(
                "px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200",
                beginnerMode ? "bg-slate-700 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
              )}
            >
              Beginner Mode
            </button>
            <button 
              onClick={() => setBeginnerMode(false)}
              className={cn(
                "px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200",
                !beginnerMode ? "bg-slate-700 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
              )}
            >
              Developer Mode
            </button>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-auto">
        {/* Left: Code Input Section */}
        <section className="flex-[1.2] flex flex-col bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden min-h-[500px]">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 border-b border-slate-800">
            <div className="flex gap-2 items-center">
              <span className="w-3 h-3 rounded-full bg-red-500/40"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/40"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/40"></span>
              <div className="relative ml-2">
                <select 
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="appearance-none bg-slate-800 text-[10px] text-slate-300 rounded-md px-3 py-1 pr-8 outline-none border border-slate-700 hover:border-slate-600 transition-colors font-mono cursor-pointer"
                >
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{result?.language || selectedLanguage}</span>
            </div>
          </div>
          
          <div className="flex-1 relative flex flex-col overflow-hidden">
            <div className="flex-1 w-full bg-slate-900 font-mono text-sm group">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-full bg-transparent p-6 outline-none resize-none text-slate-300 leading-relaxed caret-indigo-500"
                spellCheck="false"
                placeholder="// Enter code to explain..."
              />
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-4">
                 <button 
                  onClick={() => setCode('')}
                  className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-500 hover:text-slate-300"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <button 
                onClick={handleExplain}
                disabled={isAnalyzing}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-900/20 transition-all active:scale-95"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <span>Explain Code</span>
                    <Zap className="w-4 h-4 fill-white" />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right: Explanation/Output Section */}
        <section className="flex-1 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="results-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex flex-col gap-6 h-full"
              >
                {/* Summary Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <BookOpen className="w-16 h-16" />
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Code Summary</h2>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                    {result.summary}
                  </p>
                </div>

                {/* Detailed Analysis */}
                <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col min-h-0">
                  <div className="flex items-center gap-2 mb-4 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">AST Analysis</h2>
                  </div>
                  
                  <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                    {result.nodes.length > 0 ? (
                      result.nodes.map((node, i) => (
                        <div key={i} className="group bg-slate-800/40 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all">
                          <div className="p-4 flex gap-4">
                            <div className="flex-1 space-y-4">
                              <div className="flex justify-between items-center">
                                <span className={cn(
                                  "text-xs font-mono font-bold px-2 py-1 rounded inline-flex items-center gap-2",
                                  node.type === 'loop' && "bg-amber-500/10 text-amber-400 capitalize",
                                  node.type === 'condition' && "bg-blue-500/10 text-blue-400 capitalize",
                                  node.type === 'function' && "bg-emerald-500/10 text-emerald-400 capitalize",
                                  node.type === 'variable' && "bg-purple-500/10 text-purple-400 capitalize"
                                )}>
                                  Line {node.lineStart}: {node.type}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {node.identifier ? `ID: ${node.identifier}` : `MATCH: ${node.match || 'BLOCK'}`}
                                </span>
                              </div>

                              {node.codeSnippet && (
                                <div className="rounded-lg overflow-hidden border border-slate-800/50 shadow-inner">
                                  <SyntaxHighlighter
                                    language={result.language.toLowerCase()}
                                    style={vscDarkPlus}
                                    customStyle={{
                                      margin: 0,
                                      padding: '12px',
                                      fontSize: '11px',
                                      backgroundColor: '#020617',
                                    }}
                                  >
                                    {node.codeSnippet}
                                  </SyntaxHighlighter>
                                </div>
                              )}

                              <p className="text-sm text-slate-400 leading-relaxed bg-slate-800/20 p-3 rounded-lg border border-slate-800/30">
                                <strong className="text-slate-200 block mb-1">Explanation:</strong>
                                {node.explanation}
                              </p>
                              
                              {node.complexity && (
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono px-1">
                                  <Clock className="w-3 h-3" /> Efficiency: <span className="text-slate-300">{node.complexity}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                        <Code2 className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-xs">No significant constructs identified</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Improvement Suggestion / Tip */}
                <div className="bg-indigo-600/10 border border-indigo-500/30 rounded-2xl p-5 shrink-0">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 text-indigo-400">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-indigo-300">
                        {beginnerMode ? "Pro Tip" : "Complexity Overview"}
                      </h3>
                      <p className="text-xs text-indigo-300/80 mt-1 leading-relaxed">
                        {beginnerMode 
                          ? `This code uses ${result.nodes.filter(n => n.type === 'loop').length} loops. In modern coding, we often use methods like .forEach() or .map() to make it cleaner!`
                          : `Overall complexity is estimated at ${result.totalComplexity}. The dominant factor is the ${result.nodes.filter(n => n.type === 'loop').length > 0 ? 'looped iteration' : 'sequential execution'}.` 
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-600 border border-dashed border-slate-800 rounded-2xl py-12">
                <Play className="w-12 h-12 mb-4 opacity-10" />
                <p className="text-sm">Run analysis to see results here</p>
              </div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Status Bar */}
      <footer className="h-10 bg-slate-950 border-t border-slate-800 px-6 flex items-center justify-between text-[10px] text-slate-500 font-mono shrink-0">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5">
             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
             STATUS: {result ? 'ANALYSIS COMPLETE' : 'WAITING FOR INPUT'}
          </span>
          <span className="hidden sm:inline">LANGUAGE: {result?.language || 'AUTO-DETECT'}</span>
        </div>
        <div className="flex gap-4 items-center">
          <span className="flex items-center gap-1.5">
            ENGINE: AST-PARSER-L7
          </span>
          <span className="hidden md:inline">SYSTEM: PRODUCTION READY</span>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
      `}} />
    </div>
  );
}
