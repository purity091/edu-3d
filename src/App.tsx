import { useEffect, useState } from 'react';
import { BookOpen, PlayCircle, Sparkles, Star, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';

import SceneViewer from './components/3d/SceneViewer';
import { words, type WordData } from './data/words';
import { speakUtterance } from './lib/tts';

export default function App() {
  const [activeWord, setActiveWord] = useState<WordData>(() => words.find((word) => word.id === 'chicken') ?? words[0]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const handlePronounce = (text: string) => {
    setIsSpeaking(true);
    speakUtterance(text, 'en-US', 1.4, 0.8);

    window.setTimeout(() => {
      setIsSpeaking(false);
    }, 1500);
  };

  const handleWordSelect = (word: WordData) => {
    setActiveWord(word);

    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#fbbf24', '#f472b6', '#38bdf8'],
    });

    handlePronounce(word.word);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 font-sans text-slate-800 selection:bg-sky-200">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-500 shadow-inner">
            <BookOpen size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800">Kids 3D English</h1>
            <p className="text-sm font-semibold text-slate-400">Learn words in 3D! عالم الكلمات المرح!</p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:py-12 lg:flex-row">
        <aside className="w-full flex-shrink-0 lg:w-80">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-600">
            <Star className="fill-yellow-400 text-yellow-400" size={20} /> Let&apos;s Learn! هيا نتعلم
          </h2>

          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4 hide-scrollbar lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
            {words.map((word) => {
              const isActive = activeWord.id === word.id;

              return (
                <motion.button
                  key={word.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleWordSelect(word)}
                  className={`min-w-[200px] flex-shrink-0 rounded-3xl border-4 p-4 text-left transition-all lg:w-full ${
                    isActive
                      ? 'scale-100 border-sky-400 bg-white shadow-xl shadow-sky-100'
                      : 'border-transparent bg-white shadow-sm hover:bg-slate-50 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-inner ${word.color}`}>
                      <span className="pt-1 text-2xl font-bold">{word.word.charAt(0)}</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{word.word}</h3>
                      <p className="font-semibold text-slate-500">{word.arabicTranslation}</p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </aside>

        <section className="flex flex-1 flex-col gap-6">
          <div className="relative w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWord.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.4, type: 'spring' }}
              >
                <div className="group relative isolate">
                  <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-slate-500 shadow-sm backdrop-blur-sm">
                    <Sparkles size={16} className="text-yellow-400" />
                    {activeWord.category}
                  </div>

                  <SceneViewer activeWord={activeWord} />

                  <div className="absolute bottom-4 right-4 z-10 rounded-full bg-white/80 px-4 py-2 text-xs font-medium text-slate-500 opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100">
                    Drag to rotate • اسحب للتدوير
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div
            key={`${activeWord.id}-info`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="relative flex flex-col items-center justify-between gap-8 overflow-hidden rounded-3xl border-2 border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/50 md:flex-row md:p-8"
          >
            <div className={`absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-10 blur-3xl ${activeWord.color}`} />

            <div className="z-10 flex-1 text-center md:text-left">
              <div className="mb-2 flex items-center justify-center gap-3 md:justify-start">
                <h2 className="text-5xl font-black tracking-tight text-slate-800">{activeWord.word}</h2>
                <motion.button
                  animate={isSpeaking ? { rotate: [0, -10, 10, -10, 10, 0] } : {}}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                  onClick={() => handlePronounce(activeWord.word)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-500 shadow-inner transition-colors hover:bg-sky-200"
                  aria-label="Listen to word"
                >
                  <Volume2 size={24} strokeWidth={2.5} />
                </motion.button>
              </div>

              <p className="mb-6 text-3xl font-bold text-slate-400">{activeWord.arabicTranslation}</p>

              <div className="inline-block w-full rounded-2xl bg-slate-50 p-4 md:w-auto">
                <h4 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-400">Sentence • مثال</h4>
                <div className="flex items-center justify-center gap-3 md:justify-start">
                  <button
                    onClick={() => handlePronounce(activeWord.sentence)}
                    className="flex-shrink-0 text-sky-500 transition-transform hover:scale-110 hover:text-sky-600"
                    aria-label="Listen to sentence"
                  >
                    <PlayCircle size={32} />
                  </button>
                  <div className="text-left">
                    <p className="text-xl font-bold text-slate-700">{activeWord.sentence}</p>
                    <p className="text-lg font-medium text-slate-500">{activeWord.arabicSentence}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="z-10 hidden min-w-[200px] flex-col items-center justify-center gap-2 rounded-3xl bg-slate-50 p-6 md:flex">
              <div className="flex items-center gap-2 text-xl font-black uppercase tracking-widest text-slate-300">Spell</div>
              <div className="flex gap-1.5">
                {activeWord.word.split('').map((letter, index) => (
                  <motion.button
                    key={`${activeWord.id}-${letter}-${index}`}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handlePronounce(letter)}
                    className={`flex h-12 w-10 items-center justify-center rounded-xl text-xl font-bold text-white shadow-sm ${activeWord.color}`}
                  >
                    {letter.toUpperCase()}
                  </motion.button>
                ))}
              </div>
              <p className="mt-2 text-xs font-medium text-slate-400">Tap letters!</p>
            </div>
          </motion.div>
        </section>
      </main>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .hide-scrollbar::-webkit-scrollbar {
              display: none;
            }

            .hide-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `,
        }}
      />
    </div>
  );
}
