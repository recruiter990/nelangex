'use client';

import { useState, useEffect } from 'react';
import { loadUserProfile, UserProfile } from '@/lib/user';
import { speak, languageCodes } from '@/lib/speech';
import { languages } from '@/lib/languages';
import Link from 'next/link';

export default function TranslatePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [fromLang, setFromLang] = useState('en');
  const [toLang, setToLang] = useState('it');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const userProfile = loadUserProfile();
    setProfile(userProfile);
    if (userProfile?.targetLanguage) {
      setToLang(userProfile.targetLanguage);
    }
  }, []);

  const translateText = async () => {
    if (!inputText.trim()) {
      setError('Please enter text to translate');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        inputText
      )}&langpair=${fromLang}|${toLang}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.responseData && data.responseData.translatedText) {
        const translated = data.responseData.translatedText;
        setTranslatedText(translated);

        // Auto-play pronunciation
        setTimeout(() => {
          speak(translated, languageCodes[toLang]);
        }, 300);
      } else {
        setError('Translation failed. Please try again.');
      }
    } catch (err) {
      console.error('Translation error:', err);
      setError('Translation failed. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const swapLanguages = () => {
    const temp = fromLang;
    setFromLang(toLang);
    setToLang(temp);
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      translateText();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-heading font-bold text-text">Translator</h1>
            <div className="flex gap-4">
              <Link href="/learn" className="text-primary hover:underline">Learn</Link>
              <Link href="/dashboard" className="text-primary hover:underline">Dashboard</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Language Selector */}
        <div className="flex items-center gap-4 mb-6">
          <select
            value={fromLang}
            onChange={(e) => setFromLang(e.target.value)}
            className="flex-1 p-4 border-2 border-gray-200 rounded-xl bg-white font-semibold text-lg focus:border-primary focus:outline-none"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.name}
              </option>
            ))}
            <option value="en">🇬🇧 English</option>
          </select>

          <button
            onClick={swapLanguages}
            className="p-4 bg-gray-200 rounded-xl hover:bg-gray-300 transition-colors text-2xl"
            title="Swap languages"
          >
            ⇄
          </button>

          <select
            value={toLang}
            onChange={(e) => setToLang(e.target.value)}
            className="flex-1 p-4 border-2 border-gray-200 rounded-xl bg-white font-semibold text-lg focus:border-primary focus:outline-none"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.name}
              </option>
            ))}
            <option value="en">🇬🇧 English</option>
          </select>
        </div>

        {/* Input Area */}
        <div className="bg-white rounded-xl p-6 mb-6 border-2 border-gray-200 shadow-lg">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type something to translate..."
            className="w-full h-40 p-4 border-2 border-gray-200 rounded-lg resize-none focus:border-primary focus:outline-none text-lg"
            maxLength={500}
          />
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-text-light">
              {inputText.length} / 500 characters
              <span className="ml-4 text-xs">Press Ctrl+Enter to translate</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => speak(inputText, languageCodes[fromLang])}
                disabled={!inputText.trim()}
                className="px-6 py-3 bg-secondary text-white rounded-lg hover:bg-secondary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
              >
                🔊 Listen
              </button>
              <button
                onClick={translateText}
                disabled={isLoading || !inputText.trim()}
                className="px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold transform hover:scale-105"
              >
                {isLoading ? 'Translating...' : 'Translate ▼'}
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Output Area */}
        {translatedText && (
          <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-xl p-6 border-2 border-primary/20 shadow-lg">
            <div className="text-sm font-semibold text-primary mb-2">Translation:</div>
            <div className="text-3xl font-bold text-text mb-6 leading-relaxed">
              {translatedText}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => speak(translatedText, languageCodes[toLang])}
                className="px-6 py-3 bg-secondary text-white rounded-lg hover:bg-secondary-dark transition-all font-semibold flex items-center gap-2 transform hover:scale-105"
              >
                🔊 Listen
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(translatedText);
                  alert('Copied to clipboard!');
                }}
                className="px-6 py-3 bg-accent text-white rounded-lg hover:bg-accent-dark transition-all font-semibold flex items-center gap-2 transform hover:scale-105"
              >
                📋 Copy
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
