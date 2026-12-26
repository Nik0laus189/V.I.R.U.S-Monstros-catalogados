import { useRef, useState } from 'react';
import { ImageOff, ImageUp, Trash2 } from 'lucide-react';
import { imagemParaDataURL } from '../lib/arquivo.js';
import { Marcar, Texto } from './ui.jsx';

export function Imagem({ src, alt, vhs, className = '', formato = 'aspect-square', inteira }) {
  const [falhou, setFalhou] = useState('');
  const tem = src && falhou !== src;
  return (
    <div className={`relative overflow-hidden border border-borda ${formato} ${vhs && tem ? 'retrato-vhs' : ''} ${className}`}>
      {tem ? (
        <img src={src} alt={alt} className={`h-full w-full ${inteira ? 'object-contain' : 'object-cover'}`} onError={() => setFalhou(src)} draggable={false} />
      ) : (
        <div className="sem-sinal flex h-full flex-col items-center justify-center gap-1 text-oliva">
          <ImageOff size={22} aria-hidden />
          <span className="font-crt text-lg leading-none">SEM SINAL</span>
        </div>
      )}
    </div>
  );
}

/** Envio, URL e filtro. `aoMudar` recebe { src } ou { vhs }. */
export function EditorImagem({ src, vhs, aoMudar }) {
  const ref = useRef(null);
  const [erro, setErro] = useState('');
  const enviar = async (arquivo) => {
    if (!arquivo) return;
    try {
      aoMudar({ src: await imagemParaDataURL(arquivo) });
      setErro('');
    } catch {
      setErro('Não foi possível ler esta imagem. Tente PNG, JPG ou WebP.');
    }
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button className="btn flex-1" onClick={() => ref.current.click()}><ImageUp size={16} /> Enviar imagem</button>
        {src && <button className="btn btn-icone btn-perigo" onClick={() => aoMudar({ src: '' })} aria-label="Remover imagem"><Trash2 size={16} /></button>}
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { enviar(e.target.files[0]); e.target.value = ''; }} />
      <Texto rotulo="Ou URL da imagem" placeholder="https://" valor={src.startsWith('data:') ? '' : src} aoMudar={(v) => aoMudar({ src: v.trim() }, 'imagem')} />
      <Marcar rotulo="Filtro VHS" valor={vhs} aoMudar={(v) => aoMudar({ vhs: v })} />
      {erro && <p role="alert" className="text-sm text-perigo">{erro}</p>}
    </div>
  );
}
