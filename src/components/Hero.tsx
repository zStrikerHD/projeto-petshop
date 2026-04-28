interface HeroProps {
  onBookClick: () => void;
}

export default function Hero({ onBookClick }: HeroProps) {
  return (
    <section className="hero" id="inicio">
      <div className="paw-decoration paw-1">🐾</div>
      <div className="paw-decoration paw-2">🐾</div>
      <div className="paw-decoration paw-3">🐾</div>

      <div className="container hero-inner">
        <div className="hero-content">
          <div className="hero-badge">
            🐶 O melhor para seu pet
          </div>
          <h1>
            Cuidamos do seu pet com muito{' '}
            <span className="highlight">amor</span>
          </h1>
          <p>
            Agende o banho e tosa do seu melhor amigo de forma rápida e prática.
            Escolha o pacote ideal e veja os horários disponíveis em tempo real.
          </p>
          <div className="hero-buttons">
            <button className="btn btn-primary" onClick={onBookClick}>
              🐾 Agendar Agora
            </button>
            <a href="#pacotes" className="btn btn-outline">
              Ver Pacotes
            </a>
          </div>
        </div>

        <div className="hero-image">
          <img src="/hero-pets.png" alt="Pets felizes no petshop" />
        </div>
      </div>
    </section>
  );
}
