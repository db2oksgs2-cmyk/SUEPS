import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { CNAE_CATALOG } from '../data/referenceData';
import { CnaeItem } from '../types';

interface AtividadesPageProps {
  onConsultCnaeEmprego: (cnaeCodigo: string) => void;
  onConsultCnaeEmpresas: (cnaeCodigo: string) => void;
}

export const AtividadesPage: React.FC<AtividadesPageProps> = ({
  onConsultCnaeEmprego,
  onConsultCnaeEmpresas,
}) => {
  const [queryText, setQueryText] = useState('');
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return CNAE_CATALOG;
    return CNAE_CATALOG.filter(
      (item) =>
        item.codigo.toLowerCase().includes(q) ||
        item.codigoNumerico.includes(q) ||
        item.descricao.toLowerCase().includes(q) ||
        item.secaoNome.toLowerCase().includes(q)
    );
  }, [queryText]);

  const grouped = useMemo(() => {
    const map = new Map<string, { codigo: string; nome: string; items: CnaeItem[] }>();
    filtered.forEach((item) => {
      const existing = map.get(item.secaoCodigo) || {
        codigo: item.secaoCodigo,
        nome: item.secaoNome,
        items: [],
      };
      existing.items.push(item);
      map.set(item.secaoCodigo, existing);
    });
    return Array.from(map.values()).sort((a, b) => a.codigo.localeCompare(b.codigo));
  }, [filtered]);

  const toggleSection = (code: string) => {
    setOpenSections((prev) => {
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
          CLASSIFICAÇÃO CNAE
        </p>
        <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
          Atividades econômicas
        </h2>
        <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
          Atividades da CNAE presentes nas bases carregadas, organizadas por seção da classificação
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
            placeholder="Buscar por nome ou código (ex.: 6201 ou software)"
            className="w-full h-10 pl-10 pr-3.5 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] placeholder:text-[#9A9C94] focus:outline-none focus:border-[#145348]"
          />
        </div>
        <p className="text-[11.5px] text-[#7D8077] tabular-nums">
          {filtered.length} atividade(s) · fonte CNAE (IBGE/CONCLA)
        </p>
      </div>

      {/* Section Accordions */}
      <div className="space-y-2.5">
        {grouped.length === 0 ? (
          <div className="bg-white border border-[#E5E2D9] rounded-xl p-8 text-center text-[13px] text-[#7D8077]">
            Nenhuma atividade encontrada para &ldquo;{queryText}&rdquo;.
          </div>
        ) : (
          grouped.map((sec) => {
            const isOpen = openSections.has(sec.codigo) || queryText.trim().length > 0;
            return (
              <div
                key={sec.codigo}
                className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sec.codigo)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#7D8077] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#7D8077] shrink-0" />
                    )}
                    <span className="font-mono-code text-[12.5px] font-semibold text-[#1C1D1B]">
                      {sec.codigo}
                    </span>
                    <span className="text-[13.5px] font-medium text-[#1C1D1B] truncate">
                      {sec.nome}
                    </span>
                  </div>
                  <span className="text-[12px] text-[#84867E] tabular-nums whitespace-nowrap shrink-0">
                    {sec.items.length} atividades
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-[#EFECE4] divide-y divide-[#F2F0EA]">
                    {sec.items.map((cnae) => (
                      <div
                        key={cnae.codigo}
                        className="px-5 py-3.5 pl-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-start gap-2.5">
                            <span className="font-mono-code text-[12px] font-medium text-[#145348] shrink-0 mt-0.5">
                              {cnae.codigo}
                            </span>
                            <span className="text-[13px] text-[#1C1D1B] leading-snug">
                              {cnae.descricao}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => onConsultCnaeEmprego(cnae.codigo)}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#145348] hover:underline whitespace-nowrap"
                          >
                            Emprego
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onConsultCnaeEmpresas(cnae.codigo)}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#4F524B] hover:text-[#145348] hover:underline whitespace-nowrap"
                          >
                            Empresas
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
