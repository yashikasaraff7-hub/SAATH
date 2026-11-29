import React from 'react';
import { PublicLayout } from '../layouts/PublicLayout';
import { HeroSection } from '../components/landing/HeroSection';
import { LandingSections } from '../components/landing/LandingSections';
import { TestimonialsAndFaq } from '../components/landing/TestimonialsAndFaq';

export const LandingPage = () => {
  return (
    <PublicLayout>
      <HeroSection />
      <LandingSections />
      <TestimonialsAndFaq />
    </PublicLayout>
  );
};
