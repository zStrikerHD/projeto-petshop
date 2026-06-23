import { packages } from '../utils/packages';
import { formatPrice } from '../utils/api';

const services = [
  { icon: '🛁', title: 'Banho Premium', description: 'Shampoos e condicionadores de alta qualidade para cada tipo de pelagem.' },
  { icon: '✂️', title: 'Tosa Profissional', description: 'Tosa higiênica, na máquina ou tesoura, com profissionais experientes.' },
  { icon: '💅', title: 'Estética Pet', description: 'Corte de unhas, limpeza de ouvidos, escovação dental e hidratação.' },
  { icon: '🚗', title: 'Leva e Traz', description: 'Buscamos e levamos seu pet com total segurança e conforto.' },
  { icon: '🎀', title: 'Acessórios', description: 'Laços, bandanas, perfumes e acessórios para deixar seu pet estiloso.' },
];

export default function About() {
  return (
    <section className="about" id="servicos">
      <div className="container">
        <div className="section-header">
          <div className="badge">🐾 Nossos Serviços</div>
          <h2>Tudo que seu pet precisa em um só lugar</h2>
          <p>Atendimento completo e carinhoso, com profissionais qualificados e os melhores produtos.</p>
        </div>
      </div>

      {/* Carrossel 1 — Serviços (esquerda) */}
      <div className="marquee-wrapper">
        <div className="marquee-track" style={{ animationDuration: '40s' }}>
          {[...services, ...services].map((s, i) => (
            <div className="marquee-card" key={i}>
              <div className="marquee-icon">{s.icon}</div>
              <h3 className="marquee-title">{s.title}</h3>
              <p className="marquee-desc">{s.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Carrossel 2 — Planos (direita) */}
      <div className="marquee-wrapper" style={{ marginTop: 20 }}>
        <div className="marquee-track marquee-right" style={{ animationDuration: '60s' }}>
          {[...packages, ...packages].map((p, i) => (
            <div
              className="marquee-card marquee-plan"
              key={i}
              style={{ borderTop: `4px solid ${p.color ?? 'var(--primary)'}` }}
            >
              <div className="marquee-icon">{p.icon}</div>
              <h3 className="marquee-title">{p.name}</h3>
              <span className="marquee-price" style={{ color: p.color ?? 'var(--primary)' }}>
                {p.priceLabel === 'a partir de' ? 'a partir de ' : ''}
                {formatPrice(p.price)}
                {p.priceLabel && p.priceLabel !== 'a partir de' ? <small>{p.priceLabel}</small> : null}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
