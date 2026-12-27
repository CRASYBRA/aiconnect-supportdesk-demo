import { REPOSITORY_URL, SITE_KEY } from '../config.ts';

export function Footer() {
  return (
    <footer className="footer">
      <div>
        <p className="brand">
          SupportDesk <span>AI</span>
        </p>
        <p>
          Projeto de demonstração para uma candidatura a Especialista de Suporte. A loja, os planos e o horário são
          fictícios.
        </p>
      </div>
      <div>
        <p>
          <strong>Privacidade:</strong> não há servidor próprio nem rastreamento nosso. Os chamados ficam no seu
          navegador. As perguntas ao assistente vão para o serviço de IA que responde.
          {SITE_KEY ? ' O TensorPass é avisado quando esta página carrega e quando uma IA é conectada nela.' : ''}
        </p>
        <ul>
          <li>
            <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
              Código no GitHub
            </a>
          </li>
          <li>
            <a href="https://github.com/tensorpass/aiconnect" target="_blank" rel="noopener noreferrer">
              IA com TensorPass AI Connect
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
