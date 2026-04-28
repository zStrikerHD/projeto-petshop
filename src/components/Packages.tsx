import type { Package } from '../types';
import { packages } from '../utils/packages';
import { formatPrice } from '../utils/api';

interface PackagesProps {
  onSelectPackage: (pkg: Package) => void;
}

export default function Packages({ onSelectPackage }: PackagesProps) {
  return (
    <section className="packages" id="pacotes">
      <div className="container">
        <div className="section-header">
          <div className="badge">✨ Pacotes</div>
          <h2>Escolha o pacote ideal para seu pet</h2>
          <p>Temos opções para todos os tamanhos e necessidades. Escolha e agende online!</p>
        </div>

        <div className="packages-grid">
          {packages.map((pkg, i) => (
            <div
              className={`package-card reveal ${pkg.popular ? 'popular' : ''}`}
              key={pkg.id}
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              {pkg.popular && <div className="popular-badge">⭐ Mais Pedido</div>}
              <div className="package-emoji">{pkg.icon}</div>
              <h3>{pkg.name}</h3>
              <p className="description">{pkg.description}</p>
              <div className="package-price">
                {formatPrice(pkg.price)}
                <small> / sessão</small>
              </div>
              <div className="package-duration">⏱ {pkg.duration} minutos</div>
              <ul className="package-features">
                {pkg.features.map((f, j) => (
                  <li key={j}>
                    <span className="check">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                className={`btn ${pkg.popular ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onSelectPackage(pkg)}
              >
                📅 Agendar
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
