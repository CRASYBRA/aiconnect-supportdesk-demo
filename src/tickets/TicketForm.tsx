import { useImperativeHandle, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react';
import { SUPPORT_WHATSAPP } from '../config.ts';
import { CopyButton } from './CopyButton.tsx';
import { createTicket, saveTicket, ticketSummary, whatsappLink, type Ticket } from './storage.ts';
import {
  LIMITS,
  TICKET_CATEGORIES,
  URGENCIES,
  validateTicket,
  type TicketErrors,
  type TicketField,
  type TicketInput,
  type TicketPrefill,
} from './validation.ts';

export interface TicketFormHandle {
  /** Fills the form with what the visitor was reading or asking, and takes them to it. */
  prefill: (patch: TicketPrefill) => void;
}

const EMPTY: TicketInput = { name: '', whatsapp: '', category: '', urgency: 'media', description: '' };

const STORAGE_ERRORS = {
  quota: 'O armazenamento deste navegador está cheio. Exclua um chamado antigo e tente de novo.',
  unavailable: 'Este navegador bloqueou o armazenamento local, então o chamado não foi salvo.',
};

interface ControlProps {
  id: string;
  required: boolean;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

interface FieldProps {
  name: TicketField;
  label: string;
  hint?: string;
  error?: string;
  children: (control: ControlProps) => ReactNode;
}

function Field({ name, label, hint, error, children }: FieldProps) {
  const id = `chamado-${name}`;
  const describedBy = [hint && `${id}-dica`, error && `${id}-erro`].filter(Boolean).join(' ');
  return (
    <div className={`field field-${name}`}>
      <label htmlFor={id}>{label}</label>
      {children({ id, required: true, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy || undefined })}
      {hint ? (
        <p id={`${id}-dica`} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-erro`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Saved({ ticket }: { ticket: Ticket }) {
  const summary = ticketSummary(ticket);
  const whatsapp = whatsappLink(SUPPORT_WHATSAPP, summary);
  return (
    <div className="notice notice-ok field-wide">
      <div role="status">
        <p>
          <strong>Chamado {ticket.protocol} salvo neste navegador.</strong>
        </p>
        <p>
          {whatsapp
            ? 'Ele ainda não chegou à loja: envie o resumo pelo WhatsApp.'
            : 'Nada foi enviado: esta demonstração não tem servidor. Copie o resumo para enviar a um técnico.'}
        </p>
      </div>
      <div className="notice-actions">
        <CopyButton text={summary} label="Copiar resumo" />
        {whatsapp ? (
          <a className="button button-small" href={whatsapp} target="_blank" rel="noopener noreferrer">
            Enviar pelo WhatsApp
          </a>
        ) : null}
      </div>
    </div>
  );
}

interface Props {
  ref?: Ref<TicketFormHandle>;
  onSaved: () => void;
}

export function TicketForm({ ref, onSaved }: Props) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<TicketErrors>({});
  const [saved, setSaved] = useState<Ticket | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const focusField = (name: TicketField) => form.current?.querySelector<HTMLElement>(`#chamado-${name}`)?.focus();

  useImperativeHandle(ref, () => ({
    prefill({ category, description }) {
      setValues((current) => ({
        ...current,
        category: category ?? current.category,
        description: description?.slice(0, LIMITS.descriptionMax) ?? current.description,
      }));
      setSaved(null);
      form.current?.scrollIntoView({ block: 'start' });
      form.current?.querySelector<HTMLElement>('#chamado-name')?.focus({ preventScroll: true });
    },
  }));

  const change = (name: TicketField) => (event: { target: { value: string } }) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSaved(null);
    setFailure(null);
    const result = validateTicket(values);
    if (!result.ok) {
      setErrors(result.errors);
      focusField(Object.keys(result.errors)[0] as TicketField);
      return;
    }
    const ticket = createTicket(result.value);
    const stored = saveTicket(ticket);
    if (!stored.ok) {
      setFailure(STORAGE_ERRORS[stored.reason]);
      return;
    }
    setErrors({});
    setValues(EMPTY);
    setSaved(ticket);
    onSaved();
  };

  const invalid = Object.values(errors).filter(Boolean).length;

  return (
    <form ref={form} className="ticket-form card" onSubmit={submit} noValidate aria-label="Novo chamado">
      {invalid > 0 ? (
        <p className="notice notice-error field-wide" role="alert">
          {invalid === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${invalid} campos.`}
        </p>
      ) : null}

      <Field name="name" label="Seu nome" error={errors.name}>
        {(control) => (
          <input {...control} value={values.name} maxLength={LIMITS.nameMax} autoComplete="name" onChange={change('name')} />
        )}
      </Field>
      <Field name="whatsapp" label="WhatsApp" hint="Celular com DDD" error={errors.whatsapp}>
        {(control) => (
          <input
            {...control}
            type="tel"
            inputMode="tel"
            value={values.whatsapp}
            maxLength={25}
            autoComplete="tel"
            placeholder="(11) 98765-4321"
            onChange={change('whatsapp')}
          />
        )}
      </Field>
      <Field name="category" label="Categoria" error={errors.category}>
        {(control) => (
          <select {...control} value={values.category} onChange={change('category')}>
            <option value="">Escolha…</option>
            {TICKET_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field name="urgency" label="Urgência" error={errors.urgency}>
        {(control) => (
          <select {...control} value={values.urgency} onChange={change('urgency')}>
            {URGENCIES.map((urgency) => (
              <option key={urgency.id} value={urgency.id}>
                {urgency.label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field
        name="description"
        label="Descreva o problema"
        hint={`${values.description.length}/${LIMITS.descriptionMax} caracteres. Não escreva senhas.`}
        error={errors.description}
      >
        {(control) => (
          <textarea
            {...control}
            rows={5}
            value={values.description}
            maxLength={LIMITS.descriptionMax}
            placeholder="O que acontece, desde quando e o que você já tentou."
            onChange={change('description')}
          />
        )}
      </Field>

      <button type="submit" className="button field-wide">
        Salvar chamado
      </button>

      {failure ? (
        <p className="notice notice-error field-wide" role="alert">
          {failure}
        </p>
      ) : null}
      {saved ? <Saved ticket={saved} /> : null}
    </form>
  );
}
