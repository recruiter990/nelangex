'use client';

import { useState, useEffect } from 'react';
import { loadUserProfile, UserProfile } from '@/lib/user';
import { lessonsData } from '@/data/lessons';
import { speak, languageCodes } from '@/lib/speech';
import { languages } from '@/lib/languages';
import Link from 'next/link';

export default function LearnPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('numbers');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userProfile = loadUserProfile();
    setProfile(userProfile);
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-light">Loading lessons...</p>
        </div>
      </div>
    );
  }

  const targetLanguage = profile?.targetLanguage || 'it';
  const lessons = lessonsData[targetLanguage]?.basics || lessonsData['it'].basics;
  const currentLessons = lessons[selectedCategory as keyof typeof lessons] || [];

  const categories = [
    { key: 'numbers', label: 'Numbers', icon: '🔢' },
    { key: 'alphabet', label: 'Alphabet', icon: '🔤' },
    { key: 'days', label: 'Days', icon: '📅' },
    { key: 'months', label: 'Months', icon: '📆' },
    { key: 'greetings', label: 'Greetings', icon: '👋' },
    { key: 'colors', label: 'Colors', icon: '🎨' },
  ];

  const targetLangName = languages.find(l => l.code === targetLanguage)?.name || 'Italian';
  const targetLangFlag = languages.find(l => l.code === targetLanguage)?.flag || '🇮🇹';

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-heading font-bold text-text">
                {targetLangFlag} Learn {targetLangName}
              </h1>
              <p className="text-sm text-text-light">
                Master {targetLangName} step by step
              </p>
            </div>
            <div className="flex gap-4">
              <Link href="/dashboard" className="text-primary hover:underline">Dashboard</Link>
              <Link href="/translate" className="text-primary hover:underline">Translate</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Selector */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {categories.map((category) => (
            <button
              key={category.key}
              onClick={() => setSelectedCategory(category.key)}
              className={`p-4 rounded-xl border-2 transition-all transform hover:scale-105 ${
                selectedCategory === category.key
                  ? 'bg-gradient-to-r from-primary to-secondary text-white border-primary shadow-lg'
                  : 'bg-white text-text border-gray-200 hover:border-primary'
              }`}
            >
              <div className="text-3xl mb-2">{category.icon}</div>
              <div className="font-semibold">{category.label}</div>
            </button>
          ))}
        </div>

        {/* Lesson Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentLessons.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all transform hover:scale-105"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="text-3xl font-bold text-text mb-2">
                    {item.target}
                  </div>
                  <div className="text-lg text-text-light">
                    {item.english}
                  </div>
                  {item.pronunciation && (
                    <div className="text-sm text-accent mt-1 font-mono">
                      /{item.pronunciation}/
                    </div>
                  )}
                </div>
                <button
                  onClick={() => speak(item.target, languageCodes[targetLanguage])}
                  className="ml-4 p-3 bg-secondary text-white rounded-full hover:bg-secondary-dark transition-colors flex-shrink-0 shadow-md hover:shadow-lg"
                  title="Listen to pronunciation"
                >
                  🔊
                </button>
              </div>
            </div>
          ))}
        </div>

        {currentLessons.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-light">No lessons available for this category.</p>
          </div>
        )}
      </main>
    </div>
  );
}
