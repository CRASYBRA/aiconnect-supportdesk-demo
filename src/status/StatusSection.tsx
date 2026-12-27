import { useAiConnect } from '@tensorpass/aiconnect-react';
import { useSyncExternalStore } from 'react';
import { summarizeConnection, type Tone } from '../ai/connectionSummary.ts';
import { browserStorage } from '../tickets/storage.ts';
import { HOURS, isOpen } from './businessHours.ts';

function subscribeToNetwork(change: () => void) {
  window.addEventListener('online', change);
  window.addEventListener('offline', change);
  return () => {
    window.removeEventListener('online', change);
    window.removeEventListener('offline', change);
  };
}

function canStore(): boolean {
  const storage = browserStorage();
  if (!storage) return false;
  try {
    storage.setItem('supportdesk:probe', '1');
    storage.removeItem('supportdesk:probe');
    return true;
  } catch {
    return false;
  }
}

function Check({ name, value, tone }: { name: string; value: string; tone: Tone }) {
  return (
    <li className="card check">
      <span className="check-name">{name}</span>
      <span className={`pill pill-${tone}`}>{value}</span>
    </li>
  );
}

export function StatusSection() {
  const { state } = useAiConnect();
  const online = useSyncExternalStore(subscribeToNetwork, () => navigator.onLine);
  const storage = canStore();
  const ai = summarizeConnection(state);
  const open = isOpen();

  return (
    <section id="status" className="section" aria-labelledby="status-titulo">
      <header className="section-header">
        <p className="eyebrow">Agora</p>
        <h2 id="status-titulo">Status</h2>
        <p>Mostramos só o que dá para verificar daqui. Esta demonstração não monitora nenhum servidor.</p>
      </header>
      <ul className="checks">
        <Check name="Sua internet" value={online ? 'Conectada' : 'Sem conexão'} tone={online ? 'ok' : 'warn'} />
        <Check name="Salvar chamados" value={storage ? 'Disponível' : 'Bloqueado'} tone={storage ? 'ok' : 'warn'} />
        <Check name="Assistente" value={ai.title} tone={ai.tone} />
        <Check
          name="Loja (horário de exemplo)"
          value={open ? 'Aberta agora' : 'Fechada agora'}
          tone={open ? 'ok' : 'info'}
        />
      </ul>
      <dl className="hours">
        {HOURS.map((slot) => (
          <div key={slot.label}>
            <dt>{slot.label}</dt>
            <dd>
              {slot.open}h às {slot.close}h
            </dd>
          </div>
        ))}
      </dl>
      <p className="fine-print">Horário fictício, no fuso de São Paulo. Feriados não são considerados.</p>
    </section>
  );
}
