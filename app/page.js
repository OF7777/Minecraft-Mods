'use client';

import { useRef } from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import LibrarySection from '@/components/LibrarySection';

export default function Home() {
  const libraryRef = useRef(null);

  const scrollToLibrary = () => {
    libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app">
      <Header onScrollToLibrary={scrollToLibrary} />
      <HeroSection />
      <div ref={libraryRef}>
        <LibrarySection />
      </div>
    </div>
  );
}
