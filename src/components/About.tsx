const services = [
  { icon: '🛁', title: 'Banho Premium', description: 'Shampoos e condicionadores de alta qualidade para cada tipo de pelagem.' },
  { icon: '✂️', title: 'Tosa Profissional', description: 'Tosa higiênica, na máquina ou tesoura, com profissionais experientes.' },
  { icon: '💅', title: 'Estética Pet', description: 'Corte de unhas, limpeza de ouvidos, escovação dental e hidratação.' },
  { icon: '🚗', title: 'Leva e Traz', description: 'Buscamos e levamos seu pet com total segurança e conforto.' },
  { icon: '💊', title: 'Farmácia Pet', description: 'Medicamentos, vermífugos e antipulgas com orientação profissional.' },
  { icon: '🎀', title: 'Acessórios', description: 'Laços, bandanas, perfumes e acessórios para deixar seu pet estiloso.' },
];

export default function About() {
  return (
    <section className="about" id="servicos">
      <div className="container">
        <div className="section-header">
          <div className="badge">🐾 Nossos Serviços</div>
          <h2>Tudo que seu pet precisa em um só lugar</h2>
          <p>Oferecemos um atendimento completo e carinhoso, com profissionais qualificados e os melhores produtos do mercado.</p>
        </div>

        <div className="services-grid">
          {services.map((service, i) => (
            <div className="service-card reveal" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
