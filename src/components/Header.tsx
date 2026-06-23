import { useState, useEffect } from 'react';

interface HeaderProps {
  onBookClick: () => void;
  currentPage: 'home' | 'precos';
  onNavigate: (page: 'home' | 'precos') => void;
}

export default function Header({ onBookClick, currentPage, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const goHome = (hash?: string) => {
    onNavigate('home');
    closeMenu();
    if (hash) {
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
    {menuOpen && <div className="nav-backdrop" onClick={closeMenu} />}
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        <button className="logo" onClick={() => goHome()} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <div className="logo-icon">🐾</div>
          <div className="logo-text-wrap">
            <span className="logo-name">Pet <span className="logo-name-accent">Sister</span></span>
            <span className="logo-sub">Potinhas Bauru</span>
          </div>
        </button>

        <div
          className="mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          <ul className="nav-links">
            <li><button onClick={() => goHome('#inicio')}>Início</button></li>
            <li><button onClick={() => goHome('#servicos')}>Serviços</button></li>
            <li>
              <button
                onClick={() => { onNavigate('precos'); closeMenu(); window.scrollTo({ top: 0 }); }}
                className={currentPage === 'precos' ? 'nav-active' : ''}
              >
                Preços
              </button>
            </li>
            <li><button onClick={() => goHome('#contato')}>Contato</button></li>
          </ul>
          <button className="btn btn-primary" onClick={() => { onBookClick(); closeMenu(); }}>
            📅 Agendar
          </button>
        </nav>
      </div>
    </header>
    </>
  );
}
