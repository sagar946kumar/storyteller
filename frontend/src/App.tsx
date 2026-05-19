import { useState, useMemo, type KeyboardEvent } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { Sparkles, BookOpen, Loader2, Feather, Star, Wand2, BookHeart, ChevronDown, ArrowRight, ArrowLeft, RotateCcw, ImagePlus, X } from 'lucide-react';
import './index.css';

/* ─── Types ─────────────────────────────────────────────── */
interface StoryRequest {
  topic: string;
  age_group: string;
  genre: string;
  length: string;
  image_data?: string;
}

interface Scene {
  scene_id: string;
  content: string;
  scene_text?: string;
  state_diff?: Record<string, unknown>;
}

interface StoryResponse {
  story_id: string;
  title: string;
  scenes: Scene[];
}

/* ─── Sub-components ─────────────────────────────────────── */

function SelectField({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative mt-2">
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        className="premium-select w-full appearance-none pr-10 cursor-pointer text-lg py-4 border-2 border-purple-500/30 focus:border-purple-400 bg-purple-950/40"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={20}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-purple-400"
      />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse p-2">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-900/50 shrink-0" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 rounded bg-purple-900/50 w-3/4" />
            <div className="h-3 rounded bg-purple-900/30 w-full" />
            <div className="h-3 rounded bg-purple-900/30 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Animation Variants ──────────────────────────────────── */
const stepVariant: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
  visible: { 
    opacity: 1, 
    y: 0, 
    filter: "blur(0px)",
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } 
  },
  exit: { 
    opacity: 0, 
    y: -20, 
    filter: "blur(4px)",
    transition: { duration: 0.3, ease: "easeIn" } 
  }
};

const sceneVariant: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, delay: i * 0.15 },
  }),
};

/* ─── App ─────────────────────────────────────────────────── */
export default function App() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<StoryRequest>({
    topic: '',
    age_group: '3-7',
    genre: 'comedy',
    length: 'short',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [story, setStory] = useState<StoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submittedPrompt, setSubmittedPrompt] = useState<StoryRequest | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (formData.topic.trim()) {
        nextStep();
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, image_data: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image_data: undefined }));
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const resetWizard = () => {
    setStep(1);
    setStory(null);
    setSubmittedPrompt(null);
    setError(null);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);
    setStory(null);
    setSubmittedPrompt(formData);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');
      const response = await fetch(`${apiUrl}/stories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        let errorMsg = `API Error: ${response.statusText || 'Internal Server Error'}`;
        try {
          const errData = await response.json();
          if (errData && errData.detail) {
            errorMsg = `API Error: ${errData.detail}`;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const data = await response.json();
      setStory(data);
    } catch (err) {
      console.error('Error generating story:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate story. Make sure the backend is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const promptSentence = useMemo(() => {
    if (!submittedPrompt) return '';
    const wordCount = submittedPrompt.length === 'short' ? '500' : '1000';
    return `This is a story of ${submittedPrompt.topic || 'something amazing'}, age group ${submittedPrompt.age_group}, genre ${submittedPrompt.genre} in ${wordCount} words.`;
  }, [submittedPrompt]);

  const showWizard = !isLoading && !story && !error;

  return (
    <div className="magical-container">
      {/* Background Orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* ── Header ── */}
      <motion.header
        className="app-header"
        initial={{ opacity: 0, y: -32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] as const }}
      >
        <div className="logo-container">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <BookHeart className="logo-icon" size={48} />
          </motion.div>
          <h1 className="app-title">Storyteller</h1>
        </div>
        
        <AnimatePresence mode="wait">
          {submittedPrompt && (isLoading || story || error) ? (
            <motion.p
              key="generated-prompt"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xl font-medium text-purple-200 mt-4 bg-purple-900/30 py-2 px-6 rounded-full inline-block border border-purple-500/30 shadow-lg shadow-purple-900/20"
            >
              {promptSentence}
            </motion.p>
          ) : (
            <motion.p
              key="subtitle"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="app-subtitle"
            >
              B2B Educational Content Generation Platform for EdTech &amp; Publishers.
            </motion.p>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ── Main Grid ── */}
      <main className={showWizard ? "main-content" : "max-w-4xl mx-auto w-full mt-4"}>

        {/* ── Left: Control Panel (Wizard) ── */}
        <AnimatePresence>
          {showWizard && (
            <motion.div
              className="control-panel glass-card flex flex-col"
              initial={{ opacity: 0, x: -40, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 'auto' }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }}
            >
              {/* Panel Header */}
              <div className="panel-header mb-8">
                <motion.div
                  whileHover={{ rotate: 15 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="inline-block mb-2"
                >
                  <Wand2 className="text-purple-400" size={24} />
                </motion.div>
                <h2>Content Parameters</h2>
                <p>Answer the questions below to craft your story.</p>
                
                {/* Progress Indicator */}
                <div className="flex gap-2 mt-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div 
                      key={i} 
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${step >= i ? 'bg-purple-400' : 'bg-purple-900/50'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative flex-1 min-h-[220px]">
                <AnimatePresence mode="wait">
                  
                  {/* Step 1 ─ Topic */}
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      variants={stepVariant}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute inset-0 w-full"
                    >
                      <label htmlFor="topic" className="block text-2xl font-semibold tracking-wide text-white mb-4">
                        1. This story is about...
                      </label>
                      <input
                        type="text"
                        id="topic"
                        name="topic"
                        className="premium-input text-xl py-4 border-2 border-purple-500/30 focus:border-purple-400 bg-purple-950/40 w-full"
                        value={formData.topic}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        placeholder="e.g. A brave robot..."
                        autoFocus
                      />
                      
                      <div className="mt-4 flex flex-col gap-2">
                        <label className="text-sm text-purple-300 font-medium mb-1">
                          (Optional) Add a reference image:
                        </label>
                        {formData.image_data ? (
                          <div className="relative inline-block w-max rounded-xl overflow-hidden border-2 border-purple-500/50">
                            <img src={formData.image_data} alt="Reference" className="h-24 w-auto object-cover" />
                            <button 
                              onClick={removeImage}
                              className="absolute top-1 right-1 bg-black/60 p-1 rounded-full text-white hover:bg-red-500 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 bg-purple-900/30 hover:bg-purple-800/50 border border-purple-500/30 border-dashed text-purple-200 px-4 py-3 rounded-xl cursor-pointer transition-colors w-max">
                            <ImagePlus size={18} />
                            <span className="text-sm font-medium">Upload Image</span>
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                          </label>
                        )}
                      </div>
                      <div className="mt-8 flex justify-end">
                        <button
                          type="button"
                          onClick={nextStep}
                          disabled={!formData.topic.trim()}
                          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-all"
                        >
                          Next <ArrowRight size={18} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 2 ─ Age Group */}
                  {step === 2 && (
                    <motion.div
                      key="step2"
                      variants={stepVariant}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute inset-0 w-full"
                    >
                      <label htmlFor="age_group" className="block text-2xl font-semibold tracking-wide text-white mb-4">
                        2. Select the age group:
                      </label>
                      <SelectField
                        id="age_group"
                        value={formData.age_group}
                        onChange={handleChange}
                        options={[
                          { value: '3-7', label: '3-7 years old' },
                          { value: '8-12', label: '8-12 years old' },
                          { value: '13-17', label: '13-17 years old' },
                        ]}
                      />
                      <div className="mt-8 flex justify-between">
                        <button type="button" onClick={prevStep} className="flex items-center gap-2 text-purple-300 hover:text-white px-4 py-3 font-medium transition-colors">
                          <ArrowLeft size={18} /> Back
                        </button>
                        <button type="button" onClick={nextStep} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-medium transition-all">
                          Next <ArrowRight size={18} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 3 ─ Genre */}
                  {step === 3 && (
                    <motion.div
                      key="step3"
                      variants={stepVariant}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute inset-0 w-full"
                    >
                      <label htmlFor="genre" className="block text-2xl font-semibold tracking-wide text-white mb-4">
                        3. Choose a genre:
                      </label>
                      <SelectField
                        id="genre"
                        value={formData.genre}
                        onChange={handleChange}
                        options={[
                          { value: 'comedy', label: 'Comedy' },
                          { value: 'adventure', label: 'Adventure' },
                          { value: 'fantasy', label: 'Fantasy' },
                          { value: 'sci-fi', label: 'Sci-Fi' },
                          { value: 'mystery', label: 'Mystery' },
                          { value: 'fable', label: 'Fable' },
                          { value: 'historical', label: 'Historical' },
                        ]}
                      />
                      <div className="mt-8 flex justify-between">
                        <button type="button" onClick={prevStep} className="flex items-center gap-2 text-purple-300 hover:text-white px-4 py-3 font-medium transition-colors">
                          <ArrowLeft size={18} /> Back
                        </button>
                        <button type="button" onClick={nextStep} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-medium transition-all">
                          Next <ArrowRight size={18} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 4 ─ Length & Submit */}
                  {step === 4 && (
                    <motion.div
                      key="step4"
                      variants={stepVariant}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute inset-0 w-full"
                    >
                      <label htmlFor="length" className="block text-2xl font-semibold tracking-wide text-white mb-4">
                        4. Story length:
                      </label>
                      <SelectField
                        id="length"
                        value={formData.length}
                        onChange={handleChange}
                        options={[
                          { value: 'short', label: 'Short (~250 words)' },
                          { value: 'medium', label: 'Medium (~500 words)' },
                        ]}
                      />
                      
                      <div className="mt-8 flex gap-4">
                        <button type="button" onClick={prevStep} className="flex items-center justify-center bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 px-4 py-4 rounded-xl font-medium transition-colors">
                          <ArrowLeft size={20} />
                        </button>
                        
                        <motion.button
                          type="button"
                          onClick={() => handleSubmit()}
                          className={`magic-btn flex-1 !mt-0 ${isLoading ? 'loading' : ''}`}
                          disabled={isLoading}
                          whileHover={!isLoading ? { scale: 1.02, y: -2 } : {}}
                          whileTap={!isLoading ? { scale: 0.98 } : {}}
                          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="spin-icon" size={22} />
                              <span>Generating...</span>
                            </>
                          ) : (
                            <>
                              <motion.div
                                animate={{ rotate: [0, 15, -15, 0] }}
                                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                              >
                                <Sparkles size={22} />
                              </motion.div>
                              <span>Generate Story</span>
                            </>
                          )}
                          <div className="btn-glow" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Right: Display Panel ── */}
        <motion.div
          className="display-panel w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <AnimatePresence mode="wait">

            {/* Error */}
            {error && (
              <motion.div
                key="error"
                className="error-card glass-card relative"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <div className="error-icon">!</div>
                <div className="error-text">
                  <strong>Oops! Something went wrong.</strong>
                  <p>{error}</p>
                </div>
                <div className="mt-8 flex justify-center">
                   <button onClick={resetWizard} className="flex items-center gap-2 text-purple-300 hover:text-white transition-colors">
                     <RotateCcw size={16} /> Try Again
                   </button>
                </div>
              </motion.div>
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <motion.div
                key="loading"
                className="loading-card glass-card"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
              >
                <div className="magic-circle">
                  <Feather size={48} className="feather-icon" />
                </div>
                <h2 className="loading-title">Summoning characters…</h2>
                <p className="loading-subtitle">
                  The Agentic AI is planning, writing, and verifying your story.
                </p>
                <div className="loading-bar">
                  <div className="loading-progress" />
                </div>
                <div className="mt-8 w-full max-w-lg mx-auto">
                  <LoadingSkeleton />
                </div>
              </motion.div>
            )}

            {/* Empty State - Hidden when wizard is visible to avoid double boxes */}
            {!isLoading && !story && !error && !showWizard && (
              <motion.div
                key="empty"
                className="empty-card glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                <motion.div
                  className="empty-icon-wrapper"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <BookOpen size={64} />
                </motion.div>
                <h2>Your enterprise content awaits</h2>
                <p>
                  Answer the questions on the left and click generate
                  to awaken the AI agent.
                </p>
              </motion.div>
            )}

            {/* Story Output */}
            {!isLoading && story && (
              <motion.div
                key="story"
                className="story-manuscript glass-card relative"
                initial={{ opacity: 0, y: 40, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
              >
                <button 
                  onClick={resetWizard}
                  className="absolute top-6 left-6 text-purple-400 hover:text-white flex items-center gap-2 transition-colors bg-purple-900/30 px-4 py-2 rounded-full text-sm font-medium border border-purple-500/20"
                >
                  <ArrowLeft size={16} /> New Story
                </button>
                
                <div className="manuscript-header mt-8">
                  <h2>{story.title || 'A Magical Tale'}</h2>
                  <div className="badges">
                    <span className="badge badge-primary">
                      <Star size={12} /> {submittedPrompt?.genre || 'story'}
                    </span>
                    <span className="badge badge-secondary">
                      <Star size={12} /> {submittedPrompt?.age_group || 'all'}
                    </span>
                  </div>
                </div>

                <div className="story-timeline max-w-3xl mx-auto">
                  {story.scenes && story.scenes.length > 0 ? (
                    story.scenes.map((scene, idx) => {
                      const textToDisplay = scene.scene_text || scene.content || '';
                      let metadata: string | null = null;

                      if (scene.state_diff) {
                        for (const key of Object.keys(scene.state_diff)) {
                          if (key.includes('emotion')) {
                            metadata = scene.state_diff[key] as string;
                            break;
                          }
                        }
                      }

                      return (
                        <motion.div
                          key={scene.scene_id ?? idx}
                          className="timeline-scene"
                          custom={idx}
                          variants={sceneVariant}
                          initial="hidden"
                          animate="visible"
                        >
                          <div className="scene-number">
                            <span>{idx + 1}</span>
                          </div>
                          <div className="scene-content">
                            <p>{textToDisplay}</p>
                            {metadata && (
                              <div className="emotion-tag">
                                <Sparkles size={14} /> Emotion: {metadata}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="error-card">
                      The story engine returned an unexpected format.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
