/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Scale, 
  Plus, 
  Minus, 
  Table as TableIcon, 
  ShieldAlert, 
  Sparkles, 
  Loader2, 
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type AnalysisType = 'pros-cons' | 'comparison' | 'swot';

interface AnalysisResult {
  title: string;
  content: string;
  summary: string;
}

export default function App() {
  const [decision, setDecision] = useState('');
  const [analysisType, setAnalysisType] = useState<AnalysisType>('pros-cons');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateAnalysis = async () => {
    if (!decision.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const systemInstruction = `You are "The Tiebreaker", a professional decision-making assistant. 
      Your goal is to provide objective, insightful, and structured analysis for any decision.
      
      Format your response as a JSON object with:
      - title: A concise title for the analysis.
      - content: The main analysis in Markdown format.
      - summary: A 1-2 sentence recommendation or final thought.

      Analysis Types:
      - pros-cons: A balanced list of advantages and disadvantages.
      - comparison: A table-like comparison if the decision involves multiple options, or a deep dive into the trade-offs.
      - swot: A classic Strengths, Weaknesses, Opportunities, and Threats analysis.

      Be thorough but concise. Use professional language.`;

      const prompt = `Analyze this decision: "${decision}" using the ${analysisType} framework.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              summary: { type: Type.STRING }
            },
            required: ["title", "content", "summary"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('Failed to generate analysis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] selection:bg-black selection:text-white">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Scale className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">The Tiebreaker</h1>
          </div>
          <div className="text-xs font-mono text-black/40 uppercase tracking-widest">
            AI Decision Engine v1.0
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Input Section */}
          <section className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-black">
                What's weighing on your mind?
              </h2>
              <p className="text-black/60 leading-relaxed">
                Describe the decision you need to make. Be as specific as possible for the best results.
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-black/40">
                  Decision Context
                </label>
                <textarea
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  placeholder="e.g., Should I quit my corporate job to start a freelance design business?"
                  className="w-full h-40 p-4 bg-white border border-black/10 rounded-2xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all resize-none text-lg leading-relaxed shadow-sm"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-black/40">
                  Analysis Framework
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'pros-cons', label: 'Pros & Cons', icon: Scale, desc: 'Balanced list of trade-offs' },
                    { id: 'comparison', label: 'Comparison', icon: TableIcon, desc: 'Option-by-option breakdown' },
                    { id: 'swot', label: 'SWOT Analysis', icon: ShieldAlert, desc: 'Strategic internal/external view' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setAnalysisType(type.id as AnalysisType)}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border transition-all text-left group",
                        analysisType === type.id 
                          ? "bg-black border-black text-white shadow-lg" 
                          : "bg-white border-black/5 text-black hover:border-black/20"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                        analysisType === type.id ? "bg-white/10" : "bg-black/5 group-hover:bg-black/10"
                      )}>
                        <type.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold">{type.label}</div>
                        <div className={cn(
                          "text-xs",
                          analysisType === type.id ? "text-white/60" : "text-black/40"
                        )}>{type.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={generateAnalysis}
                disabled={loading || !decision.trim()}
                className="w-full py-4 bg-black text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-black/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-black/10 active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Break the Tie
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Result Section */}
          <section className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!result && !loading && !error && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full min-h-[400px] border-2 border-dashed border-black/10 rounded-3xl flex flex-col items-center justify-center p-12 text-center space-y-4"
                >
                  <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center">
                    <Sparkles className="text-black/20 w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-xl">Ready when you are</h3>
                    <p className="text-black/40 max-w-xs">
                      Enter your decision on the left and choose a framework to see the AI analysis.
                    </p>
                  </div>
                </motion.div>
              )}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center p-12 space-y-6"
                >
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-black/5 rounded-full" />
                    <div className="w-20 h-20 border-4 border-t-black rounded-full absolute top-0 animate-spin" />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="font-bold text-xl animate-pulse">Consulting the Oracle</h3>
                    <p className="text-black/40">Weighing pros, cons, and possibilities...</p>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-100 p-8 rounded-3xl flex flex-col items-center text-center space-y-4"
                >
                  <AlertCircle className="text-red-500 w-12 h-12" />
                  <div className="space-y-2">
                    <h3 className="font-bold text-red-900">Something went wrong</h3>
                    <p className="text-red-700/60">{error}</p>
                  </div>
                  <button 
                    onClick={generateAnalysis}
                    className="px-6 py-2 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors"
                  >
                    Try Again
                  </button>
                </motion.div>
              )}

              {result && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white border border-black/5 rounded-3xl overflow-hidden shadow-sm">
                    <div className="p-8 border-b border-black/5 flex items-center justify-between bg-black/[0.02]">
                      <div className="space-y-1">
                        <div className="text-xs font-bold uppercase tracking-wider text-black/40">Analysis Result</div>
                        <h3 className="text-2xl font-bold text-black">{result.title}</h3>
                      </div>
                      <button 
                        onClick={() => setResult(null)}
                        className="p-2 hover:bg-black/5 rounded-full transition-colors"
                      >
                        <RefreshCw className="w-5 h-5 text-black/40" />
                      </button>
                    </div>
                    
                    <div className="p-8 prose prose-black max-w-none">
                      <div className="markdown-body">
                        <ReactMarkdown 
                          components={{
                            h1: ({node, ...props}) => <h1 className="text-2xl font-bold mt-6 mb-4" {...props} />,
                            h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-6 mb-3 border-b border-black/5 pb-2" {...props} />,
                            h3: ({node, ...props}) => <h3 className="text-lg font-bold mt-4 mb-2" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2 mb-4" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-2 mb-4" {...props} />,
                            li: ({node, ...props}) => <li className="text-black/80" {...props} />,
                            p: ({node, ...props}) => <p className="leading-relaxed mb-4 text-black/80" {...props} />,
                            table: ({node, ...props}) => (
                              <div className="overflow-x-auto my-6">
                                <table className="w-full border-collapse border border-black/10 rounded-lg" {...props} />
                              </div>
                            ),
                            th: ({node, ...props}) => <th className="bg-black/5 border border-black/10 p-3 text-left font-bold" {...props} />,
                            td: ({node, ...props}) => <td className="border border-black/10 p-3" {...props} />,
                            strong: ({node, ...props}) => <strong className="font-bold text-black" {...props} />,
                          }}
                        >
                          {result.content}
                        </ReactMarkdown>
                      </div>
                    </div>

                    <div className="p-8 bg-black text-white">
                      <div className="flex gap-4">
                        <div className="shrink-0 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-bold uppercase tracking-wider text-white/40">The Verdict</div>
                          <p className="text-lg font-medium leading-relaxed italic">
                            "{result.summary}"
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-8 text-black/20 py-4">
                    <div className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">Opportunities</span>
                    </div>
                    <div className="w-1 h-1 bg-black/10 rounded-full" />
                    <div className="flex items-center gap-2">
                      <Minus className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">Risks</span>
                    </div>
                    <div className="w-1 h-1 bg-black/10 rounded-full" />
                    <div className="flex items-center gap-2">
                      <ChevronRight className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">Growth</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 mt-12">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-40">
            <Scale className="w-4 h-4" />
            <span className="font-bold text-sm tracking-tight">The Tiebreaker</span>
          </div>
          <div className="text-xs text-black/30 font-medium">
            Powered by Gemini AI • Built for better decisions
          </div>
          <div className="flex gap-6 text-xs font-bold uppercase tracking-widest text-black/40">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Help</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
