import { useState, useEffect } from 'react';
import type { Package } from './types';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Packages from './components/Packages';
import BookingModal from './components/BookingModal';
import Footer from './components/Footer';
import { packages } from './utils/packages';

export default function App() {
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleBookClick = () => {
    // Default to the popular package
    const popular = packages.find(p => p.popular) || packages[0];
    setSelectedPackage(popular);
    setShowModal(true);
  };

  const handleSelectPackage = (pkg: Package) => {
    setSelectedPackage(pkg);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPackage(null);
  };

  // Scroll reveal animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Lock body scroll when modal open
  useEffect(() => {
    document.body.style.overflow = showModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  return (
    <>
      <Header onBookClick={handleBookClick} />
      <main>
        <Hero onBookClick={handleBookClick} />
        <About />
        <Packages onSelectPackage={handleSelectPackage} />
      </main>
      <Footer />

      {showModal && selectedPackage && (
        <BookingModal
          selectedPackage={selectedPackage}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
}
