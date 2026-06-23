import type { Package } from '../types';
import { mainPackages } from '../utils/packages';
import { formatPrice } from '../utils/api';

interface PackagesProps {
  onSelectPackage: (pkg: Package) => void;
  onNavigate: (page: 'home' | 'precos') => void;
}

export default function Packages({ onSelectPackage, onNavigate }: PackagesProps) {
  return (
    <section className="packages" id="pacotes">
      <div className="container">
        <div className="section-header">
          <div className="badge">✨ Pacotes</div>
          <h2>Serviços mais pedidos</h2>
          <p>Escolha e agende online de forma rápida e fácil!</p>
        </div>

        <div className="packages-grid">
          {mainPackages.map((pkg, i) => (
            <div
              className={`package-card reveal ${pkg.popular ? 'popular' : ''}`}
              key={pkg.id}
              style={{ transitionDelay: `${i * 0.1}s`, borderColor: pkg.popular ? pkg.color : undefined }}
            >
              {pkg.popular && (
                <div className="popular-badge" style={{ background: `linear-gradient(135deg, ${pkg.color}, #9B5DE5)` }}>
                  ⭐ Mais Pedido
                </div>
              )}
              <div className="package-emoji">{pkg.icon}</div>
              <h3>{pkg.name}</h3>
              <p className="description">{pkg.description}</p>
              <div className="package-price" style={{ color: pkg.color }}>
                {pkg.variants ? 'a partir de ' : ''}{formatPrice(pkg.price)}
                <small> / sessão</small>
              </div>
              <div className="package-duration">⏱ {pkg.duration} minutos</div>
              <ul className="package-features">
                {pkg.features.map((f, j) => (
                  <li key={j}>
                    <span className="check" style={{ color: pkg.color }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                className={`btn ${pkg.popular ? 'btn-primary' : 'btn-outline'}`}
                style={pkg.popular ? { background: pkg.color, borderColor: pkg.color } : { borderColor: pkg.color, color: pkg.color }}
                onClick={() => onSelectPackage(pkg)}
              >
                📅 Agendar
              </button>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Também oferecemos Filhotes, Creche, Pacote de Viagem, Babá Pet e Táxi Dog.
          </p>
          <button
            className="btn btn-outline"
            onClick={() => { onNavigate('precos'); window.scrollTo({ top: 0 }); }}
          >
            📋 Ver tabela completa de preços
          </button>
        </div>
      </div>
    </section>
  );
}
