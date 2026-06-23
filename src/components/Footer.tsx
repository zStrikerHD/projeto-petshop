export default function Footer() {
  return (
    <footer className="footer" id="contato">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">
              <div className="logo-icon">🐾</div>
              <div className="logo-text-wrap">
                <span className="logo-name">Pet <span className="logo-name-accent">Sister</span></span>
                <span className="logo-sub">Potinhas Bauru</span>
              </div>
            </div>
            <p>
              Cuidando do seu melhor amigo com carinho e profissionalismo.
              Agende online e garanta o melhor atendimento para seu pet.
            </p>
          </div>

          <div>
            <h4>Links Rápidos</h4>
            <ul>
              <li><a href="#inicio">Início</a></li>
              <li><a href="#servicos">Serviços</a></li>
              <li><a href="#pacotes">Pacotes</a></li>
              <li><a href="#contato">Contato</a></li>
            </ul>
          </div>

          <div>
            <h4>Horário de Funcionamento</h4>
            <ul>
              <li><span>📅 Seg a Sex: 8h - 18h</span></li>
              <li><span>📅 Sábado: 8h - 14h</span></li>
              <li><span>🚫 Domingo: Fechado</span></li>
            </ul>
          </div>

          <div>
            <h4>Contato</h4>
            <ul>
              <li><a href="tel:+5511999999999">📞 (11) 99999-9999</a></li>
              <li><a href="mailto:contato@petshop.com">📧 contato@petshop.com</a></li>
              <li><span>📍 Rua dos Pets, 123 - SP</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Pet Sister — Potinhas Bauru. Todos os direitos reservados.</span>
          <span>Feito com ❤️ para os pets</span>
        </div>
      </div>
    </footer>
  );
}
