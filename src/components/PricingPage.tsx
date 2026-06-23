import { packages } from '../utils/packages';
import { formatPrice } from '../utils/api';
import type { Package } from '../types';

interface PricingPageProps {
  onSelectPackage: (pkg: Package) => void;
  onNavigate: (page: 'home' | 'precos') => void;
}

export default function PricingPage({ onSelectPackage, onNavigate }: PricingPageProps) {
  return (
    <div className="pricing-page">
      <div className="pricing-page-header">
        <button className="pricing-back-btn" onClick={() => onNavigate('home')}>
          ← Voltar
        </button>
        <h1>Tabela de Preços</h1>
        <p>Escolha o serviço ideal para o seu pet</p>
      </div>

      <div className="container">
        <div className="pricing-grid">
          {packages.map(pkg => (
            <div className="pricing-card" key={pkg.id}>
              <div className="pricing-card-header" style={{ background: pkg.color ?? 'var(--primary)' }}>
                <span className="pricing-icon">{pkg.icon}</span>
                <h2>{pkg.name}</h2>
                {pkg.popular && <span className="pricing-popular-badge">⭐ Mais pedido</span>}
              </div>

              <div className="pricing-card-body">
                <p className="pricing-description">{pkg.description}</p>

                {pkg.variants ? (
                  <table className="price-table">
                    <tbody>
                      {pkg.variants.map(v => (
                        <tr key={v.label}>
                          <td className="price-table-label">{v.label}</td>
                          <td className="price-table-price">
                            {v.price === 0
                              ? <span className="price-consult">Sob orçamento</span>
                              : <strong>{formatPrice(v.price)}</strong>
                            }
                            {v.price > 0 && pkg.priceLabel && (
                              <small className="price-suffix">{pkg.priceLabel}</small>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="price-single">
                    {pkg.priceLabel === 'a partir de' && (
                      <span className="price-from">a partir de</span>
                    )}
                    <span className="price-value">{formatPrice(pkg.price)}</span>
                    {pkg.priceLabel && pkg.priceLabel !== 'a partir de' && (
                      <span className="price-suffix">{pkg.priceLabel}</span>
                    )}
                  </div>
                )}

                <button
                  className="btn btn-primary pricing-book-btn"
                  style={{ background: pkg.color ?? 'var(--primary)', borderColor: pkg.color }}
                  onClick={() => onSelectPackage(pkg)}
                >
                  📅 Agendar
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pricing-footer-note">
          <p>🐾 Raças específicas, consultar valores &nbsp;|&nbsp; 🚗 Táxi Dog a partir de R$ 20,00</p>
          <p style={{ marginTop: 8 }}>Dúvidas? Ligue: <strong>(XX) XXXX-OOOO</strong></p>
        </div>
      </div>
    </div>
  );
}
