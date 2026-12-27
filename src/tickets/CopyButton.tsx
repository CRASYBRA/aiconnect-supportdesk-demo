import { useState } from 'react';

/** Copies a text, and says so. When the browser refuses, it shows the text to be selected by hand. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'refused'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('refused');
    }
  };

  return (
    <>
      <button type="button" className="button button-small button-ghost" onClick={() => void copy()}>
        {status === 'copied' ? 'Copiado' : label}
      </button>
      <span className="visually-hidden" role="status">
        {status === 'copied' ? 'Texto copiado' : ''}
      </span>
      {status === 'refused' ? (
        <label className="copy-fallback">
          O navegador não deixou copiar. Selecione o texto:
          <textarea readOnly rows={6} value={text} onFocus={(event) => event.target.select()} />
        </label>
      ) : null}
    </>
  );
}
