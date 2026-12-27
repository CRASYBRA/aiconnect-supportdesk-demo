import type { TicketPrefill } from '../tickets/validation.ts';

const PLANS = [
  {
    name: 'Avulso',
    price: 'R$ 80',
    unit: 'por atendimento remoto',
    audience: 'Para resolver um problema pontual.',
    items: ['Diagnóstico remoto', 'Impressora, Wi-Fi ou programas', 'Orientação de backup'],
  },
  {
    name: 'Casa',
    price: 'R$ 49',
    unit: 'por mês',
    audience: 'Para até 2 computadores da família.',
    items: ['2 atendimentos remotos por mês', 'Revisão de segurança', 'Ajuda com backup na nuvem'],
    featured: true,
  },
  {
    name: 'Pequeno escritório',
    price: 'R$ 249',
    unit: 'por mês',
    audience: 'Para até 5 computadores.',
    items: ['Atendimento prioritário', 'Rede, impressoras e Microsoft 365', 'Visita combinada quando preciso'],
  },
];

export function PlansSection({ onOpenTicket }: { onOpenTicket: (prefill: TicketPrefill) => void }) {
  return (
    <section id="planos" className="section" aria-labelledby="planos-titulo">
      <header className="section-header">
        <p className="eyebrow">Planos</p>
        <h2 id="planos-titulo">Escolha o tamanho do apoio</h2>
        <p>
          <span className="pill pill-warn">Valores de exemplo</span> A loja é fictícia: estes planos não estão à venda.
        </p>
      </header>
      <ul className="plans">
        {PLANS.map((plan) => (
          <li key={plan.name} className={plan.featured ? 'card plan plan-featured' : 'card plan'}>
            <h3>{plan.name}</h3>
            <p className="plan-price">
              <strong>{plan.price}</strong> <span>{plan.unit}</span>
            </p>
            <p>{plan.audience}</p>
            <ul>
              {plan.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button
              type="button"
              className={plan.featured ? 'button' : 'button button-ghost'}
              aria-label={`Tenho interesse no plano ${plan.name}`}
              onClick={() =>
                onOpenTicket({ category: 'outro', description: `Tenho interesse no plano ${plan.name} (valor de exemplo).` })
              }
            >
              Tenho interesse
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
