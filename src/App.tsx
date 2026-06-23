import { useState, useEffect } from 'react';
import type { Package } from './types';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Packages from './components/Packages';
import BookingModal from './components/BookingModal';
import Footer from './components/Footer';
import PricingPage from './components/PricingPage';
import { packages } from './utils/packages';

type Page = 'home' | 'precos';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleBookClick = () => {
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

  // Scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [currentPage]);

  // Trava scroll quando modal aberto
  useEffect(() => {
    document.body.style.overflow = showModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  return (
    <>
      <Header
        onBookClick={handleBookClick}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      {currentPage === 'home' ? (
        <main>
          <Hero onBookClick={handleBookClick} />
          <About />
          <Packages onSelectPackage={handleSelectPackage} onNavigate={setCurrentPage} />
        </main>
      ) : (
        <PricingPage onSelectPackage={handleSelectPackage} onNavigate={setCurrentPage} />
      )}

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
