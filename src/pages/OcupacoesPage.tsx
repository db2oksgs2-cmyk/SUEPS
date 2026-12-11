import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { CBO_CATALOG } from '../data/referenceData';
import { CboItem } from '../types';

interface OcupacoesPageProps {
  onConsultCbo: (cboCodigo: string) => void;
}

export const OcupacoesPage: React.FC<OcupacoesPageProps> = ({ onConsultCbo }) => {
  const [queryText, setQueryText] = useState('');
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return CBO_CATALOG;
    return CBO_CATALOG.filter(
      (item) =>
        item.codigo.toLowerCase().includes(q) ||
        item.codigo.replace(/\D/g, '').includes(q) ||
        item.titulo.toLowerCase().includes(q) ||
        item.grandeGrupoNome.toLowerCase().includes(q)
    );
  }, [queryText]);

  const grouped = useMemo(() => {
    const map = new Map<string, { codigo: string; nome: string; items: CboItem[] }>();
    filtered.forEach((item) => {
      const existing = map.get(item.grandeGrupoCodigo) || {
        codigo: item.grandeGrupoCodigo,
        nome: item.grandeGrupoNome,
        items: [],
      };
      existing.items.push(item);
      map.set(item.grandeGrupoCodigo, existing);
    });
    return Array.from(map.values()).sort((a, b) => a.codigo.localeCompare(b.codigo));
  }, [filtered]);

  const toggleGroup = (code: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-[#E5E2D9] max-w-2xl">
        <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">
          CLASSIFICAÇÃO CBO
        </p>
        <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
          Ocupações
        </h2>
        <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
          Todas as ocupações da CBO presentes nas bases carregadas, organizadas pela hierarquia
          oficial. Busque por nome ou código.
        </p>
      </div>

      {/* Search */}
      <div className="space-y-2">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#84867E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Buscar por nome ou código (ex.: 2124 ou desenvolvedor)"
            className="w-full h-10 pl-10 pr-3.5 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] placeholder:text-[#9A9C94] focus:outline-none focus:border-[#145348]"
          />
        </div>
        <p className="text-[11.5px] text-[#7D8077] tabular-nums">
          {filtered.length} ocupação(ões) · fonte CBO (MTE)
        </p>
      </div>

      {/* Hierarchy Accordions */}
      <div className="space-y-2.5">
        {grouped.length === 0 ? (
          <div className="bg-white border border-[#E5E2D9] rounded-xl p-8 text-center text-[13px] text-[#7D8077]">
            Nenhuma ocupação encontrada para &ldquo;{queryText}&rdquo;.
          </div>
        ) : (
          grouped.map((group) => {
            const isOpen = openGroups.has(group.codigo) || queryText.trim().length > 0;
            return (
              <div
                key={group.codigo}
                className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(group.codigo)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#7D8077] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#7D8077] shrink-0" />
                    )}
                    <span className="font-mono-code text-[12.5px] font-semibold text-[#1C1D1B]">
                      {group.codigo}
                    </span>
                    <span className="text-[13.5px] font-medium text-[#1C1D1B] truncate">
                      {group.nome}
                    </span>
                  </div>
                  <span className="text-[12px] text-[#84867E] tabular-nums whitespace-nowrap shrink-0">
                    {group.items.length} ocupações
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-[#EFECE4] divide-y divide-[#F2F0EA]">
                    {group.items.map((cbo) => (
                      <div
                        key={cbo.codigo}
                        className="px-5 py-3 pl-12 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAF9F6]"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono-code text-[12px] font-medium text-[#145348]">
                              {cbo.codigo}
                            </span>
                            <span className="text-[13px] font-medium text-[#1C1D1B]">
                              {cbo.titulo}
                            </span>
                          </div>
                          <p className="text-[11.5px] text-[#7D8077] mt-0.5">{cbo.familia}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onConsultCbo(cbo.codigo)}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#145348] hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
                        >
                          Ver em Emprego
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
