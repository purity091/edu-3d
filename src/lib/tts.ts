export const speakUtterance = (text: string, lang: string = 'en-US', pitch: number = 1.2, rate: number = 0.9) => {
  if (!('speechSynthesis' in window)) {
    console.warn('Text-to-speech not supported.');
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.pitch = pitch; // higher pitch for kids
  utterance.rate = rate;   // slightly slower for clarity

  // Try to find a friendly or default voice
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => v.lang.startsWith(lang) && (v.name.includes('Google') || v.name.includes('Samantha')));
  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  window.speechSynthesis.speak(utterance);
};
