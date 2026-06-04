'use client';

import { useRef, useState } from 'react';
import { compressImages } from '@/lib/images';

export type FotoPreview = {
  id: string;
  file: File;
  url: string;
};

type PhotoUploaderProps = {
  fotos: FotoPreview[];
  onChange: (fotos: FotoPreview[]) => void;
  max?: number;
};

export function PhotoUploader({ fotos, onChange, max = 10 }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processando, setProcessando] = useState(false);

  async function handleFiles(list: FileList | null) {
    if (!list?.length) return;
    const restante = max - fotos.length;
    if (restante <= 0) return;

    setProcessando(true);
    try {
      const novos = Array.from(list).slice(0, restante);
      const comprimidos = await compressImages(novos);
      const previews: FotoPreview[] = comprimidos.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        url: URL.createObjectURL(file),
      }));
      onChange([...fotos, ...previews]);
    } finally {
      setProcessando(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function remover(id: string) {
    const alvo = fotos.find((f) => f.id === id);
    if (alvo) URL.revokeObjectURL(alvo.url);
    onChange(fotos.filter((f) => f.id !== id));
  }

  return (
    <div className="photo-uploader">
      <div className="photo-grid">
        {fotos.map((f) => (
          <div key={f.id} className="photo-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt="Preview" />
            <button
              type="button"
              className="photo-remove"
              onClick={() => remover(f.id)}
              aria-label="Remover foto"
            >
              ×
            </button>
          </div>
        ))}
        {fotos.length < max && (
          <button
            type="button"
            className="photo-add"
            onClick={() => inputRef.current?.click()}
            disabled={processando}
          >
            <span className="photo-add-icon">📷</span>
            <span>{processando ? 'Processando...' : 'Adicionar foto'}</span>
            <small>{fotos.length}/{max}</small>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="field-hint">
        Toque para tirar foto ou escolher da galeria. Até {max} imagens (máx. 8 MB cada).
      </p>
    </div>
  );
}
