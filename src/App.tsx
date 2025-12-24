import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from 'recharts';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  BarChart3,
  RefreshCcw,
  Save,
  MessageCircle,
  MousePointer2,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- UI Components ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Slider = ({ label, value, onChange, description }) => (
  <div className="mb-6">
    <div className="flex justify-between items-center mb-2">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <span className="text-sm font-bold text-blue-600">{value}/10</span>
    </div>
    <input
      type="range"
      min="1"
      max="10"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
    />
    <p className="text-xs text-slate-500 mt-1">{description}</p>
  </div>
);

const MetricInput = ({ label, icon: Icon, actual, target, onActualChange, onTargetChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
    <div className="flex items-center gap-3 md:col-span-2 mb-2">
      <div className="p-2 bg-blue-100 rounded-md text-blue-600">
        <Icon size={18} />
      </div>
      <span className="font-semibold text-slate-700">{label}</span>
    </div>
    
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">Actual Result</label>
      <input
        type="number"
        value={actual}
        onChange={(e) => onActualChange(parseInt(e.target.value) || 0)}
        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
        placeholder="0"
      />
    </div>
    
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">Goal / Target</label>
      <input
        type="number"
        value={target}
        onChange={(e) => onTargetChange(parseInt(e.target.value) || 0)}
        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
        placeholder="100"
      />
    </div>
  </div>
);

// --- Main Application ---

export default function ContentPostMortem() {
  const [step, setStep] = useState(1);
  
  // 1. Prediction State (Subjective 1-10)
  const [predictions, setPredictions] = useState({
    teach: 5,
    mean: 5,
    inspire: 5,
    memorable: 5
  });

  // 2. Reality State (Raw Numbers)
  const [metrics, setMetrics] = useState({
    saves: { actual: 0, target: 100 },      // Maps to Teach
    shares: { actual: 0, target: 50 },      // Maps to Mean
    clicks: { actual: 0, target: 50 },      // Maps to Inspire
    retention: { actual: 0, target: 1000 }  // Maps to Memorable (Views/Retention)
  });

  // 3. Calculated Scores (Normalized to 1-10)
  const [scores, setScores] = useState({
    teach: 0,
    mean: 0,
    inspire: 0,
    memorable: 0
  });

  const calculateScore = (actual, target) => {
    if (target === 0) return 0;
    const ratio = actual / target;
    // Cap at 10 (if they exceeded goal, it's a 10/10 performance)
    return Math.min(Math.round(ratio * 10), 10); 
  };

  const analyze = () => {
    const newScores = {
      teach: calculateScore(metrics.saves.actual, metrics.saves.target),
      mean: calculateScore(metrics.shares.actual, metrics.shares.target),
      inspire: calculateScore(metrics.clicks.actual, metrics.clicks.target),
      memorable: calculateScore(metrics.retention.actual, metrics.retention.target),
    };
    setScores(newScores);
    setStep(2);
  };

  const reset = () => {
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Analysis Logic ---

  const getVerdict = () => {
    const avgPrediction = (predictions.teach + predictions.mean + predictions.inspire + predictions.memorable) / 4;
    const avgReality = (scores.teach + scores.mean + scores.inspire + scores.memorable) / 4;
    const diff = avgReality - avgPrediction;

    if (diff > 2) return { 
      title: "The Underrated Gem", 
      desc: "You underestimated this content. The audience resonated with this topic much more than you expected.",
      color: "text-green-600",
      bg: "bg-green-50"
    };
    if (diff < -2) return { 
      title: "The Flop", 
      desc: "You had high hopes, but the data didn't back it up. This usually means the value wasn't clear or the hook failed.",
      color: "text-red-600",
      bg: "bg-red-50"
    };
    if (scores.memorable > 7 && scores.teach < 4) return {
      title: "All Sizzle, No Steak",
      desc: "Great views (Memorable), but low saves (Teach). You entertained them, but didn't provide enough utility.",
      color: "text-orange-600",
      bg: "bg-orange-50"
    };
    if (scores.teach > 7 && scores.memorable < 4) return {
      title: "The Boring Textbook",
      desc: "High saves (Teach), but low views. The content is valuable, but the packaging/hook was boring.",
      color: "text-blue-600",
      bg: "bg-blue-50"
    };
    
    return { 
      title: "Accurate Prediction", 
      desc: "Your intuition matched the market response. You have a good pulse on your audience.",
      color: "text-slate-600",
      bg: "bg-slate-50"
    };
  };

  const verdict = getVerdict();

  const chartData = [
    { subject: 'Teach (Utility)', A: predictions.teach, B: scores.teach, fullMark: 10 },
    { subject: 'Mean (Context)', A: predictions.mean, B: scores.mean, fullMark: 10 },
    { subject: 'Inspire (Action)', A: predictions.inspire, B: scores.inspire, fullMark: 10 },
    { subject: 'Memorable (Hook)', A: predictions.memorable, B: scores.memorable, fullMark: 10 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <BarChart3 size={20} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Post-Mortem Matrix</h1>
              <p className="text-xs text-slate-500">Prediction vs. Reality</p>
            </div>
          </div>
          {step === 2 && (
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              <RefreshCcw size={16} />
              New Review
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        
        {step === 1 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Input Data</h2>
              <p className="text-slate-600 max-w-lg mx-auto">
                Compare what you <em>thought</em> would happen against what <em>actually</em> happened to train your creative intuition.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Prediction */}
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
                  <Brain className="text-purple-500" />
                  <h3 className="font-bold text-lg">The Prediction</h3>
                </div>
                
                <Slider 
                  label="Teach (Utility)" 
                  value={predictions.teach} 
                  onChange={(v) => setPredictions({...predictions, teach: v})}
                  description="Did you think this was highly saveable/educational?"
                />
                <Slider 
                  label="Mean (Resonance)" 
                  value={predictions.mean} 
                  onChange={(v) => setPredictions({...predictions, mean: v})}
                  description="Did you expect high shares or emotional replies?"
                />
                <Slider 
                  label="Inspire (Action)" 
                  value={predictions.inspire} 
                  onChange={(v) => setPredictions({...predictions, inspire: v})}
                  description="Did you expect clicks or profile visits?"
                />
                <Slider 
                  label="Memorable (Hook)" 
                  value={predictions.memorable} 
                  onChange={(v) => setPredictions({...predictions, memorable: v})}
                  description="Did you think the hook would stop the scroll?"
                />
              </Card>

              {/* Right Column: Reality */}
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
                  <Target className="text-blue-500" />
                  <h3 className="font-bold text-lg">The Reality</h3>
                </div>

                <MetricInput 
                  label="Saves (Teach)" 
                  icon={Save}
                  actual={metrics.saves.actual}
                  target={metrics.saves.target}
                  onActualChange={(v) => setMetrics({...metrics, saves: {...metrics.saves, actual: v}})}
                  onTargetChange={(v) => setMetrics({...metrics, saves: {...metrics.saves, target: v}})}
                />
                <MetricInput 
                  label="Shares/Replies (Mean)" 
                  icon={MessageCircle}
                  actual={metrics.shares.actual}
                  target={metrics.shares.target}
                  onActualChange={(v) => setMetrics({...metrics, shares: {...metrics.shares, actual: v}})}
                  onTargetChange={(v) => setMetrics({...metrics, shares: {...metrics.shares, target: v}})}
                />
                <MetricInput 
                  label="Clicks/Visits (Inspire)" 
                  icon={MousePointer2}
                  actual={metrics.clicks.actual}
                  target={metrics.clicks.target}
                  onActualChange={(v) => setMetrics({...metrics, clicks: {...metrics.clicks, actual: v}})}
                  onTargetChange={(v) => setMetrics({...metrics, clicks: {...metrics.clicks, target: v}})}
                />
                <MetricInput 
                  label="Views/Reach (Memorable)" 
                  icon={Eye}
                  actual={metrics.retention.actual}
                  target={metrics.retention.target}
                  onActualChange={(v) => setMetrics({...metrics, retention: {...metrics.retention, actual: v}})}
                  onTargetChange={(v) => setMetrics({...metrics, retention: {...metrics.retention, target: v}})}
                />
              </Card>
            </div>

            <div className="flex justify-center pt-4">
              <button 
                onClick={analyze}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-12 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center gap-2 text-lg"
              >
                Generate Analysis <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* The Verdict Banner */}
            <div className={`rounded-xl p-8 border ${verdict.bg} border-slate-200 text-center`}>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">The Verdict</h2>
              <h3 className={`text-3xl font-extrabold mb-3 ${verdict.color}`}>{verdict.title}</h3>
              <p className="text-slate-700 max-w-2xl mx-auto text-lg">{verdict.desc}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Radar Chart */}
              <Card className="p-6 flex flex-col items-center justify-center min-h-[400px]">
                <h3 className="font-bold text-lg mb-4 text-slate-700 w-full text-left">Gap Analysis</h3>
                <div className="w-full h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" />
                      <PolarRadiusAxis angle={30} domain={[0, 10]} />
                      <Radar
                        name="Prediction"
                        dataKey="A"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.3}
                      />
                      <Radar
                        name="Reality"
                        dataKey="B"
                        stroke="#2563eb"
                        fill="#2563eb"
                        fillOpacity={0.6}
                      />
                      <Legend />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Detailed Breakdown */}
              <div className="space-y-4">
                <Card className="p-6">
                  <h3 className="font-bold text-lg mb-4 text-slate-700">Pillar Audit</h3>
                  <div className="space-y-6">
                    {[
                      { 
                        label: "Teach (Utility)", 
                        score: scores.teach, 
                        pred: predictions.teach,
                        advice: "If low: Simplify the 'how-to'. Make it frictionless." 
                      },
                      { 
                        label: "Mean (Resonance)", 
                        score: scores.mean, 
                        pred: predictions.mean,
                        advice: "If low: You missed the emotional context. Adjust tone." 
                      },
                      { 
                        label: "Inspire (Action)", 
                        score: scores.inspire, 
                        pred: predictions.inspire,
                        advice: "If low: The CTA was too high friction or proof was weak." 
                      },
                      { 
                        label: "Memorable (Hook)", 
                        score: scores.memorable, 
                        pred: predictions.memorable,
                        advice: "If low: Work on the first 3 seconds visually." 
                      },
                    ].map((item, i) => (
                      <div key={i} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-slate-700">{item.label}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-400">Pred: {item.pred}</span>
                            <span className={`font-bold ${item.score >= item.pred ? 'text-green-600' : 'text-red-500'}`}>
                              Actual: {item.score}/10
                            </span>
                          </div>
                        </div>
                        {item.score < 5 && (
                          <div className="flex items-start gap-2 bg-orange-50 p-3 rounded-md text-sm text-orange-800">
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            <p>{item.advice}</p>
                          </div>
                        )}
                        {item.score >= 8 && (
                          <div className="flex items-start gap-2 bg-green-50 p-3 rounded-md text-sm text-green-800">
                            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                            <p>Great work. Analyze why this worked and template it.</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

