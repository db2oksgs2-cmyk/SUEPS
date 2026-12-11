import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import { UFS } from '../data/referenceData';
import { EconomicRecord } from '../types';
import { downloadCsv, formatCurrencyMilBR, formatIntegerBR } from '../utils/formatters';

interface ContextoEconomicoPageProps {
  economicRecords: EconomicRecord[];
}

export const ContextoEconomicoPage: React.FC<ContextoEconomicoPageProps> = ({
  economicRecords,
}) => {
  const years = useMemo(() => {
    const s = new Set(economicRecords.map((r) => r.ano));
    return Array.from(s).sort((a, b) => b - a);
  }, [economicRecords]);

  const activities = useMemo(() => {
    const s = new Set(economicRecords.map((r) => r.atividadeEconomica));
    return Array.from(s).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [economicRecords]);

  const [ano, setAno] = useState<number>(years[0] || 2023);
  const [uf, setUf] = useState<string>('Todas');
  const [atividade, setAtividade] = useState<string>('Todas');

  const filtered = useMemo(() => {
    return economicRecords
      .filter((r) => {
        if (r.ano !== ano) return false;
        if (uf !== 'Todas' && r.territorio !== uf) return false;
        if (atividade !== 'Todas' && r.atividadeEconomica !== atividade) return false;
        return true;
      })
      .sort((a, b) => b.valorAdicionadoMil - a.valorAdicionadoMil);
  }, [economicRecords, ano, uf, atividade]);

  // Avoid double-counting territorial GDP across activity rows (per IBGE methodology note)
  const kpis = useMemo(() => {
    const pibByTerritory = new Map<string, number>();
    const activitySet = new Set<string>();
    let totalVa = 0;

    filtered.forEach((r) => {
      if (!pibByTerritory.has(r.territorio)) {
        pibByTerritory.set(r.territorio, r.pibTotalMil);
      }
      totalVa += r.valorAdicionadoMil;
      activitySet.add(r.atividadeEconomica);
    });

    let totalPib = 0;
    pibByTerritory.forEach((v) => {
      totalPib += v;
    });

    return {
      totalPib: pibByTerritory.size > 0 ? totalPib : null,
      totalVa: filtered.length > 0 ? totalVa : null,
      activityCount: activitySet.size,
    };
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      `contexto_economico_${ano}_${uf}.csv`,
      ['Território', 'Atividade Econômica', 'Valor Adicionado (R$ mil)', 'PIB Total (R$ mil)', 'Ano', 'Fonte'],
      filtered.map((r) => [
        r.territorioNome,
        r.atividadeEconomica,
        r.valorAdicionadoMil,
        r.pibTotalMil,
        r.ano,
        r.fonte,
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">
            CONTAS REGIONAIS
          </p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Contexto Econômico
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            PIB territorial e valor adicionado por atividade econômica, conforme a granularidade
            disponível nas Contas Regionais e no PIB dos Municípios do IBGE.
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3 shrink-0 min-w-[210px]">
          <p className="text-[10px] font-semibold tracking-[0.1em] text-[#84867E]">UNIDADE</p>
          <p className="text-[13px] font-semibold text-[#1C1D1B] mt-1">R$ mil (preços correntes)</p>
          <p className="text-[11.5px] text-[#6B6E67] mt-0.5 tabular-nums">
            Fonte: PIB_MUN / IBGE · ano {ano}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">Ano</label>
            <select
              value={ano}
              onChange={(e) => setAno(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
              Território (UF)
            </label>
            <select
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
            >
              <option value="Todas">Todas as UFs</option>
              {UFS.map((u) => (
                <option key={u.sigla} value={u.sigla}>
                  {u.sigla} · {u.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
              Atividade econômica
            </label>
            <select
              value={atividade}
              onChange={(e) => setAtividade(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
            >
              <option value="Todas">Todas as atividades</option>
              {activities.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard
          title="PIB total do território"
          value={kpis.totalPib !== null ? formatCurrencyMilBR(kpis.totalPib) : 'Indisponível'}
          unavailable={kpis.totalPib === null}
          tone="sage"
          metaLeftLabel="Base"
          metaLeftValue={uf === 'Todas' ? '27 UFs (soma única)' : `Total oficial ${uf}`}
          metaRightLabel="Fonte"
          metaRightValue="PIB_MUN"
        />
        <KpiCard
          title="Valor adicionado selecionado"
          value={kpis.totalVa !== null ? formatCurrencyMilBR(kpis.totalVa) : 'Indisponível'}
          unavailable={kpis.totalVa === null}
          tone="slate"
          metaLeftLabel="Unidade"
          metaLeftValue="R$ mil"
          metaRightLabel="Ano"
          metaRightValue={String(ano)}
        />
        <KpiCard
          title="Atividades com dado"
          value={formatIntegerBR(kpis.activityCount)}
          tone="amber"
          metaLeftLabel="Recorte"
          metaLeftValue={uf === 'Todas' ? 'Todas as UFs' : uf}
          metaRightLabel="Ano"
          metaRightValue={String(ano)}
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EFECE4] flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
            SÉRIE DE VALOR ADICIONADO ({filtered.length} registros)
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#3C3F39] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0]"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFECE4] text-[10.5px] font-semibold tracking-[0.08em] text-[#7D8077]">
                <th className="py-3 px-5">TERRITÓRIO</th>
                <th className="py-3 px-4">ATIVIDADE ECONÔMICA</th>
                <th className="py-3 px-4 text-right">VALOR ADICIONADO</th>
                <th className="py-3 px-4 text-right">PIB TOTAL</th>
                <th className="py-3 px-3 text-right">ANO</th>
                <th className="py-3 px-5 text-right">FONTE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EA] text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-5 text-center text-[#7D8077]">
                    Período não carregado para este recorte.
                  </td>
                </tr>
              ) : (
                filtered.slice(0, 60).map((row) => (
                  <tr key={row.id} className="hover:bg-[#F9F8F5] transition-colors">
                    <td className="py-3 px-5 font-medium text-[#1C1D1B] whitespace-nowrap">
                      {row.territorioNome}
                    </td>
                    <td className="py-3 px-4 text-[#4F524B]">{row.atividadeEconomica}</td>
                    <td className="py-3 px-4 text-right tabular-nums font-medium text-[#1C1D1B] whitespace-nowrap">
                      {formatIntegerBR(row.valorAdicionadoMil)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#5B5D56] whitespace-nowrap">
                      {formatIntegerBR(row.pibTotalMil)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#5B5D56]">{row.ano}</td>
                    <td className="py-3 px-5 text-right font-mono-code text-[11.5px] text-[#7D8077]">
                      {row.fonte}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Methodological Footer */}
      <footer className="pt-4 border-t border-[#E5E2D9] space-y-1.5 text-[11.5px] text-[#7D8077] leading-relaxed">
        <p>
          Valores em <strong className="font-medium text-[#4F524B]">R$ mil (preços correntes)</strong>.
          A granularidade varia por território: o valor adicionado por atividade está disponível para
          o Brasil e as UFs; para os municípios, conforme a publicação do PIB dos Municípios.
        </p>
        <p>
          O cartão de PIB total usa o total oficial do nível selecionado quando ele existe; sem esse
          total, soma cada território uma única vez no ano, porque o PIB territorial se repete em
          uma linha por atividade. Níveis diferentes nunca são somados.
        </p>
        <p>
          Quando houver receita divulgada por uma empresa, ela aparece em campo próprio, com fonte e
          período, na ficha da empresa. Receita não é PIB da empresa e não é somada ao PIB
          territorial.
        </p>
      </footer>
    </div>
  );
};
