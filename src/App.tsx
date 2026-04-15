import { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  Image as ImageIcon, 
  Send, 
  RefreshCw, 
  Copy, 
  Check, 
  Linkedin, 
  Instagram, 
  Twitter, 
  Facebook, 
  MessageSquare,
  Hash,
  Lightbulb,
  BrainCircuit,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { geminiService, GenerationParams } from './services/geminiService';

const PLATFORMS = [
  { id: 'LinkedIn', icon: Linkedin, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'Instagram', icon: Instagram, color: 'text-pink-600', bg: 'bg-pink-50' },
  { id: 'Twitter/X', icon: Twitter, color: 'text-slate-900', bg: 'bg-slate-100' },
  { id: 'Reddit', icon: MessageSquare, color: 'text-orange-600', bg: 'bg-orange-50' },
  { id: 'Facebook', icon: Facebook, color: 'text-blue-700', bg: 'bg-blue-50' },
];

const TONES = ['Professional', 'Funny', 'Motivational', 'Educational', 'Viral', 'Sarcastic', 'Empathetic'];
const GOALS = ['Engagement', 'Leads', 'Brand Awareness', 'Followers', 'Sales', 'Community Building'];
const CONTENT_TYPES = ['Post', 'Caption', 'Meme', 'Thread', 'Comment', 'Reply', 'Article Summary'];
const NICHES = ['Technology', 'Sales', 'Marketing', 'Finance', 'Health & Wellness', 'Real Estate', 'Education', 'Lifestyle', 'E-commerce'];
const WRITING_STYLES = ['Standard', 'POV (Point of View)', 'Storytelling', 'Contrarian', 'How-to', 'Listicle', 'Personal Story'];
const LENGTHS = ['Short', 'Medium', 'Long'];
const VOCABULARIES = ['Business', 'Influencer', 'Casual'];

export default function App() {
  const [params, setParams] = useState<GenerationParams>({
    topic: '',
    platform: 'LinkedIn',
    audience: '',
    tone: 'Professional',
    goal: 'Engagement',
    contentType: 'Post',
    niche: 'Technology',
    style: 'Standard',
    length: 'Medium',
    vocabulary: 'Business',
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [result, setResult] = useState<{ content: string; hashtags: string[]; strategy: string } | null>(null);
  const [research, setResearch] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!params.topic) return;
    setIsGenerating(true);
    setResult(null);
    try {
      const data = await geminiService.generateContent(params);
      setResult(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResearch = async () => {
    if (!params.topic) return;
    setIsResearching(true);
    try {
      const data = await geminiService.researchTopic(params.topic);
      setResearch(data || null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsResearching(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!params.topic) return;
    setIsGeneratingImage(true);
    try {
      const imageUrl = await geminiService.generateImage(`A high-quality social media visual for: ${params.topic}. Style: ${params.tone}`, imageSize);
      setGeneratedImage(imageUrl);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(`${result.content}\n\n${result.hashtags.join(' ')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-bg-main">
      {/* Sidebar - Controls */}
      <aside className="w-full md:w-64 bg-sidebar-bg text-white p-6 md:h-screen overflow-y-auto z-10 flex flex-col">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-white shadow-sm">
            <Sparkles size={18} />
          </div>
          <h1 className="font-bold text-lg tracking-tight">SocialCraft</h1>
        </div>

        <nav className="flex-1 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-4 px-2">Campaign Builder</div>
          
          <div className="space-y-6">
            {/* Topic Input */}
            <div className="space-y-1.5">
              <label className="label-text text-slate-400">Main Topic / Rough Idea</label>
              <textarea
                placeholder="e.g. Why AI won't replace sales people, or just paste your rough thoughts here..."
                className="w-full p-3 rounded-md border border-slate-700 bg-slate-800/50 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-h-[100px] text-white placeholder:text-slate-500"
                value={params.topic}
                onChange={(e) => setParams({ ...params, topic: e.target.value })}
              />
            </div>

            {/* Niche Selection */}
            <div className="space-y-1.5">
              <label className="label-text text-slate-400">Industry / Niche</label>
              <select
                className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                value={params.niche}
                onChange={(e) => setParams({ ...params, niche: e.target.value })}
              >
                {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            {/* Writing Style Selection */}
            <div className="space-y-1.5">
              <label className="label-text text-slate-400">Writing Style / POV</label>
              <select
                className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                value={params.style}
                onChange={(e) => setParams({ ...params, style: e.target.value })}
              >
                {WRITING_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Platform Selection */}
            <div className="space-y-1.5">
              <label className="label-text text-slate-400">Target Platforms</label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setParams({ ...params, platform: p.id })}
                    className={cn(
                      "p-2 rounded-md border transition-all",
                      params.platform === p.id 
                        ? "border-primary bg-primary text-white" 
                        : "border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600"
                    )}
                    title={p.id}
                  >
                    <p.icon size={18} />
                  </button>
                ))}
              </div>
            </div>

            {/* Audience Input */}
            <div className="space-y-1.5">
              <label className="label-text text-slate-400">Target Audience</label>
              <input
                type="text"
                placeholder="e.g. Founders & CEOs"
                className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white placeholder:text-slate-500"
                value={params.audience}
                onChange={(e) => setParams({ ...params, audience: e.target.value })}
              />
            </div>

            {/* Dropdowns */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="label-text text-slate-400">Tone</label>
                <select
                  className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                  value={params.tone}
                  onChange={(e) => setParams({ ...params, tone: e.target.value })}
                >
                  {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="label-text text-slate-400">Goal</label>
                <select
                  className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                  value={params.goal}
                  onChange={(e) => setParams({ ...params, goal: e.target.value })}
                >
                  {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="label-text text-slate-400">Content Type</label>
              <select
                className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                value={params.contentType}
                onChange={(e) => setParams({ ...params, contentType: e.target.value })}
              >
                {CONTENT_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="label-text text-slate-400">Length</label>
                <select
                  className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                  value={params.length}
                  onChange={(e) => setParams({ ...params, length: e.target.value as any })}
                >
                  {LENGTHS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="label-text text-slate-400">Vocab</label>
                <select
                  className="w-full p-2.5 rounded-md border border-slate-700 bg-slate-800/50 text-sm text-white"
                  value={params.vocabulary}
                  onChange={(e) => setParams({ ...params, vocabulary: e.target.value as any })}
                >
                  {VOCABULARIES.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </div>
        </nav>

        {/* Action Buttons */}
        <div className="pt-8 space-y-3 mt-auto">
          <button
            onClick={handleResearch}
            disabled={isResearching || !params.topic}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 transition-all text-xs font-semibold disabled:opacity-50"
          >
            {isResearching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            Research Topic
          </button>
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !params.topic}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-md bg-primary text-white hover:bg-primary-hover transition-all font-bold text-sm shadow-lg shadow-black/20 disabled:opacity-50"
          >
            {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            Generate Drafts
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto h-screen">
        <div className="max-w-5xl mx-auto">
          <header className="mb-10">
            <h2 className="text-3xl font-bold text-text-main tracking-tight">New Content Campaign</h2>
            <p className="text-text-muted mt-1">Define your strategy and let AI generate optimized cross-platform drafts.</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Research Section */}
              <AnimatePresence>
                {research && (
                  <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-blue-900"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Search size={16} className="text-blue-600" />
                      <h3 className="font-bold uppercase tracking-widest text-[10px]">Research Insights</h3>
                    </div>
                    <div className="text-sm leading-relaxed whitespace-pre-wrap opacity-90">
                      {research}
                    </div>
                    <button 
                      onClick={() => setResearch(null)}
                      className="mt-4 text-[10px] font-bold uppercase tracking-wider text-blue-600 hover:text-blue-800 underline"
                    >
                      Dismiss Insights
                    </button>
                  </motion.section>
                )}
              </AnimatePresence>

              {/* Result Section */}
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-24 space-y-4 bg-white border border-border-main rounded-2xl"
                  >
                    <div className="relative">
                      <div className="w-12 h-12 border-3 border-slate-100 border-t-primary rounded-full animate-spin" />
                      <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" size={20} />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-text-main">AI is thinking deeply...</p>
                      <p className="text-xs text-text-muted">Crafting the perfect strategy for your audience</p>
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                  >
                    {/* Content Card */}
                    <div className="bg-white rounded-2xl p-8 border border-border-main shadow-sm relative group">
                      <div className="absolute top-6 right-6 flex gap-1">
                        <button 
                          onClick={copyToClipboard}
                          className="p-2 rounded-md hover:bg-accent-bg text-text-muted hover:text-primary transition-all"
                          title="Copy to clipboard"
                        >
                          {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                        </button>
                        <button 
                          onClick={handleGenerate}
                          className="p-2 rounded-md hover:bg-accent-bg text-text-muted hover:text-primary transition-all"
                          title="Regenerate"
                        >
                          <RefreshCw size={18} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-lg bg-accent-bg flex items-center justify-center">
                          {(() => {
                            const platform = PLATFORMS.find(p => p.id === params.platform);
                            const Icon = platform?.icon;
                            return Icon ? <Icon size={20} className={platform?.color} /> : null;
                          })()}
                        </div>
                        <div>
                          <h3 className="font-bold text-base">{params.platform} {params.contentType}</h3>
                          <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Generated Content</p>
                        </div>
                      </div>

                      <div className="editorial-text text-lg md:text-xl whitespace-pre-wrap mb-8">
                        {result.content}
                      </div>

                      <div className="flex flex-wrap gap-2 mb-8">
                        {result.hashtags.map((tag, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-md bg-accent-bg text-text-muted text-xs font-semibold">
                            #{tag.replace('#', '')}
                          </span>
                        ))}
                      </div>

                      <div className="pt-6 border-t border-border-main">
                        <div className="flex items-center gap-2 mb-2 text-primary">
                          <BrainCircuit size={14} />
                          <h4 className="text-[10px] font-bold uppercase tracking-widest">Strategy Breakdown</h4>
                        </div>
                        <p className="text-xs text-text-muted italic leading-relaxed">
                          {result.strategy}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-32 text-center space-y-6 bg-white border border-border-main border-dashed rounded-2xl"
                  >
                    <div className="w-20 h-20 bg-accent-bg rounded-2xl flex items-center justify-center text-slate-300">
                      <Sparkles size={40} />
                    </div>
                    <div className="max-w-sm">
                      <h2 className="text-xl font-bold text-text-main mb-2">Ready to create?</h2>
                      <p className="text-sm text-text-muted">Fill in the campaign details and let SocialCraft handle the heavy lifting. We'll use deep thinking to craft your perfect post.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sidebar Right - Stats & Visuals */}
            <div className="space-y-6">
              <div className="bg-white border border-border-main rounded-xl p-5 shadow-sm">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-4">Visual Companion</h3>
                
                {generatedImage ? (
                  <div className="relative group rounded-lg overflow-hidden border border-border-main">
                    <img 
                      src={generatedImage} 
                      alt="Generated visual" 
                      className="w-full aspect-square object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={handleGenerateImage}
                        className="px-4 py-2 bg-white rounded-md font-bold text-xs flex items-center gap-2 hover:scale-105 transition-transform"
                      >
                        <RefreshCw size={14} />
                        Regenerate
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleGenerateImage}
                    disabled={isGeneratingImage}
                    className="w-full aspect-square border-2 border-dashed border-border-main rounded-lg flex flex-col items-center justify-center gap-3 hover:bg-accent-bg hover:border-primary/30 transition-all group"
                  >
                    {isGeneratingImage ? (
                      <>
                        <Loader2 size={24} className="animate-spin text-primary" />
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Painting...</p>
                      </>
                    ) : (
                      <>
                        <ImageIcon size={24} className="text-slate-300 group-hover:text-primary transition-colors" />
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-text-main uppercase tracking-wider">Generate Visual</p>
                          <p className="text-[9px] text-text-muted mt-1">AI-powered image generation</p>
                        </div>
                      </>
                    )}
                  </button>
                )}

                <div className="mt-4 flex items-center justify-between bg-accent-bg p-1 rounded-lg">
                  {(['1K', '2K', '4K'] as const).map(size => (
                    <button
                      key={size}
                      onClick={() => setImageSize(size)}
                      className={cn(
                        "flex-1 py-1.5 rounded-md text-[10px] font-bold transition-all",
                        imageSize === size ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-main"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-border-main rounded-xl p-5 shadow-sm">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1">Monthly Usage</h3>
                <div className="text-2xl font-bold text-text-main">42 / 100</div>
                <div className="h-1.5 bg-accent-bg rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-primary w-[42%] rounded-full" />
                </div>
                <p className="text-[10px] text-text-muted mt-3">Credits reset in 12 days</p>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                <p className="text-xs text-blue-800 leading-relaxed">
                  <strong>💡 Pro Tip:</strong> LinkedIn audiences engage 34% more with posts that include a personal anecdote or "failure" story.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

