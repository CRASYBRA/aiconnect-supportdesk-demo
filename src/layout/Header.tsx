const LINKS = [
  ['assistente', 'Assistente'],
  ['base', 'Base de ajuda'],
  ['chamado', 'Abrir chamado'],
  ['status', 'Status'],
  ['planos', 'Planos'],
];

export function Header() {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <a className="brand" href="#conteudo">
          <img src="/favicon.svg" alt="" width="30" height="30" />
          SupportDesk <span>AI</span>
        </a>
        <span className="pill pill-warn">Demonstração</span>
        <nav aria-label="Seções da página">
          <ul>
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}
