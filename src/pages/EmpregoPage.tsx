import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Info } from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import {
  CBO_CATALOG,
  CNAE_CATALOG,
  COMITES_SETORIAIS,
  REGIOES,
  UF_BY_SIGLA,
  UFS,
} from '../data/referenceData';
import {
  Comite2027Version,
  DataSourceRecord,
  EmploymentRecord,
  NavSectionId,
  SenaiCourse,
} from '../types';
import {
  downloadCsv,
  formatCompactBR,
  formatIntegerBR,
  formatSignedIntegerBR,
} from '../utils/formatters';

interface EmpregoPageProps {
  employmentRecords: EmploymentRecord[];
  courses: SenaiCourse[];
  dataSources: DataSourceRecord[];
  activeComiteVersion: Comite2027Version;
  initialCboFilter?: string;
  initialCnaeFilter?: string;
  onNavigate: (section: NavSectionId) => void;
  onClearExternalFilters?: () => void;
}

type ConsultTab = 'nacional' | 'comites2027';
type QueryMode = 'ocupacao' | 'setor';
type ResultDimension = 'uf' | 'municipio' | 'atividade' | 'ocupacao';
type ComiteDimension = 'comite' | 'uf' | 'atividade' | 'ocupacao';
type SortKey = 'vinculos' | 'admissoes' | 'desligamentos' | 'saldo';

function getHeatTileStyle(ratio: number, isSelected: boolean): string {
  const ring = isSelected ? 'ring-2 ring-[#145348] ring-offset-1' : '';
  if (ratio <= 0) return `bg-[#ECEEEB] text-[#6B6E67] ${ring}`;
  if (ratio < 0.08) return `bg-[#E2EBE7] text-[#283B35] ${ring}`;
  if (ratio < 0.22) return `bg-[#CBE0D8] text-[#1D352E] ${ring}`;
  if (ratio < 0.45) return `bg-[#A7C9BD] text-[#142D26] ${ring}`;
  if (ratio < 0.72) return `bg-[#5A9A87] text-white ${ring}`;
  return `bg-[#197461] text-white ${ring}`;
}

export const EmpregoPage: React.FC<EmpregoPageProps> = ({
  employmentRecords,
  courses,
  dataSources,
  activeComiteVersion,
  initialCboFilter,
  initialCnaeFilter,
  onNavigate,
  onClearExternalFilters,
}) => {
  const [consultTab, setConsultTab] = useState<ConsultTab>('nacional');
  const [queryMode, setQueryMode] = useState<QueryMode>('ocupacao');

  // Consulta nacional filters
  const availableYears = useMemo(() => {
    const set = new Set(employmentRecords.map((r) => r.ano));
    return Array.from(set).sort((a, b) => b - a);
  }, [employmentRecords]);

  const [ano, setAno] = useState<number>(availableYears[0] || 2025);
  const [regiao, setRegiao] = useState<string>('Todos');
  const [uf, setUf] = useState<string>('Todos');
  const [municipio, setMunicipio] = useState<string>('Todos');
  const [cnaeCodigo, setCnaeCodigo] = useState<string>('Todos');
  const [cboCodigo, setCboCodigo] = useState<string>('Todos');
  const [cursoId, setCursoId] = useState<string>('Todos');

  const [dimension, setDimension] = useState<ResultDimension>('atividade');
  const [sortKey, setSortKey] = useState<SortKey>('vinculos');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Comitês 2027 filters
  const [comiteFilter, setComiteFilter] = useState<string>('Todos');
  const [comiteUfFilter, setComiteUfFilter] = useState<string>('Todos');
  const [comiteDimension, setComiteDimension] = useState<ComiteDimension>('comite');

  // Apply external drill-down from CBO/CNAE reference pages
  useEffect(() => {
    if (initialCboFilter) {
      setConsultTab('nacional');
      setQueryMode('ocupacao');
      setCboCodigo(initialCboFilter);
      setCnaeCodigo('Todos');
      setCursoId('Todos');
      setDimension('atividade');
      onClearExternalFilters?.();
    } else if (initialCnaeFilter) {
      setConsultTab('nacional');
      setQueryMode('setor');
      setCnaeCodigo(initialCnaeFilter);
      setCboCodigo('Todos');
      setCursoId('Todos');
      setDimension('ocupacao');
      onClearExternalFilters?.();
    }
  }, [initialCboFilter, initialCnaeFilter, onClearExternalFilters]);

  // Validated vs unvalidated SENAI courses
  const { validatedCourses, unvalidatedCourseNames } = useMemo(() => {
    const validated: SenaiCourse[] = [];
    const unvalidated: string[] = [];
    courses.forEach((c) => {
      const hasValid = c.occupations.some((o) => o.status === 'Validado');
      if (hasValid) validated.push(c);
      else unvalidated.push(c.name);
    });
    return { validatedCourses: validated, unvalidatedCourseNames: unvalidated };
  }, [courses]);

  const selectedCourseCbos = useMemo(() => {
    if (cursoId === 'Todos') return null;
    const found = courses.find((c) => c.id === cursoId);
    if (!found) return null;
    return new Set(found.occupations.filter((o) => o.status === 'Validado').map((o) => o.cboCodigo));
  }, [cursoId, courses]);

  // Cascading UF & Municipio options
  const filteredUfOptions = useMemo(() => {
    if (regiao === 'Todos') return UFS;
    return UFS.filter((u) => u.regiao === regiao);
  }, [regiao]);

  const municipioOptions = useMemo(() => {
    const set = new Set<string>();
    employmentRecords.forEach((r) => {
      if (regiao !== 'Todos' && r.regiao !== regiao) return;
      if (uf !== 'Todos' && r.uf !== uf) return;
      set.add(r.municipio);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [employmentRecords, regiao, uf]);

  // Distinct CNAE & CBO options across records + catalog
  const cnaeOptions = useMemo(() => {
    const map = new Map<string, string>();
    CNAE_CATALOG.forEach((c) => map.set(c.codigo, c.descricao));
    employmentRecords.forEach((r) => {
      if (r.cnaeCodigo && !map.has(r.cnaeCodigo)) map.set(r.cnaeCodigo, r.cnaeDescricao);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [employmentRecords]);

  const cboOptions = useMemo(() => {
    const map = new Map<string, string>();
    CBO_CATALOG.forEach((c) => map.set(c.codigo, c.titulo));
    employmentRecords.forEach((r) => {
      if (r.cboCodigo && !map.has(r.cboCodigo)) map.set(r.cboCodigo, r.cboDescricao);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [employmentRecords]);

  // Filtered records for selected year (excluding UF when building the UF map so user can click other UFs cleanly)
  const matchesNonGeoAndYear = (r: EmploymentRecord, targetYear: number, includeGeo: boolean) => {
    if (r.ano !== targetYear) return false;
    if (includeGeo) {
      if (regiao !== 'Todos' && r.regiao !== regiao) return false;
      if (uf !== 'Todos' && r.uf !== uf) return false;
      if (municipio !== 'Todos' && r.municipio !== municipio) return false;
    }
    if (cnaeCodigo !== 'Todos' && r.cnaeCodigo !== cnaeCodigo) return false;
    if (cboCodigo !== 'Todos' && r.cboCodigo !== cboCodigo) return false;
    if (selectedCourseCbos && !selectedCourseCbos.has(r.cboCodigo)) return false;
    return true;
  };

  const filteredRecords = useMemo(
    () => employmentRecords.filter((r) => matchesNonGeoAndYear(r, ano, true)),
    [employmentRecords, ano, regiao, uf, municipio, cnaeCodigo, cboCodigo, selectedCourseCbos]
  );

  // Records for UF map (respects year, CNAE, CBO, Curso, and Região, but keeps all UFs visible for selection)
  const mapTotalsByUf = useMemo(() => {
    const map: Record<string, number> = {};
    UFS.forEach((u) => (map[u.sigla] = 0));
    employmentRecords.forEach((r) => {
      if (!matchesNonGeoAndYear(r, ano, false)) return;
      if (regiao !== 'Todos' && r.regiao !== regiao) return;
      map[r.uf] = (map[r.uf] || 0) + (r.vinculosAtivos ?? 0);
    });
    return map;
  }, [employmentRecords, ano, regiao, cnaeCodigo, cboCodigo, selectedCourseCbos]);

  const maxMapUfValue = useMemo(() => {
    return Math.max(1, ...Object.values(mapTotalsByUf));
  }, [mapTotalsByUf]);

  // KPI Aggregation
  const kpis = useMemo(() => {
    let vinculos = 0;
    let hasVinculos = false;
    let admissoes = 0;
    let hasAdmissoes = false;
    let desligamentos = 0;
    let hasDesligamentos = false;

    filteredRecords.forEach((r) => {
      if (r.vinculosAtivos !== null) {
        vinculos += r.vinculosAtivos;
        hasVinculos = true;
      }
      if (r.admissoes !== null) {
        admissoes += r.admissoes;
        hasAdmissoes = true;
      }
      if (r.desligamentos !== null) {
        desligamentos += r.desligamentos;
        hasDesligamentos = true;
      }
    });

    const hasSaldo = hasAdmissoes && hasDesligamentos;
    return {
      vinculos: hasVinculos ? vinculos : null,
      admissoes: hasAdmissoes ? admissoes : null,
      desligamentos: hasDesligamentos ? desligamentos : null,
      saldo: hasSaldo ? admissoes - desligamentos : null,
    };
  }, [filteredRecords]);

  // State comparison (current year vs previous year)
  const prevYear = ano - 1;
  const stateComparison = useMemo(() => {
    const currByUf: Record<string, number> = {};
    const prevByUf: Record<string, number> = {};

    employmentRecords.forEach((r) => {
      if (r.ano === ano && matchesNonGeoAndYear(r, ano, false)) {
        if (regiao === 'Todos' || r.regiao === regiao) {
          currByUf[r.uf] = (currByUf[r.uf] || 0) + (r.vinculosAtivos ?? 0);
        }
      } else if (r.ano === prevYear && matchesNonGeoAndYear(r, prevYear, false)) {
        if (regiao === 'Todos' || r.regiao === regiao) {
          prevByUf[r.uf] = (prevByUf[r.uf] || 0) + (r.vinculosAtivos ?? 0);
        }
      }
    });

    const list = Object.entries(currByUf)
      .map(([sigla, curr]) => ({
        sigla,
        curr,
        prev: prevByUf[sigla] || 0,
      }))
      .sort((a, b) => b.curr - a.curr)
      .slice(0, 6);

    const maxVal = Math.max(1, ...list.map((i) => Math.max(i.curr, i.prev)));
    return { items: list, maxVal };
  }, [employmentRecords, ano, prevYear, regiao, cnaeCodigo, cboCodigo, selectedCourseCbos]);

  // Results Table Aggregation
  const tableRows = useMemo(() => {
    const grouped = new Map<
      string,
      {
        key: string;
        label: string;
        sublabel?: string;
        vinculos: number;
        admissoes: number | null;
        desligamentos: number | null;
        saldo: number | null;
      }
    >();

    filteredRecords.forEach((r) => {
      let key = '';
      let label = '';
      let sublabel: string | undefined;

      if (dimension === 'uf') {
        key = r.uf;
        label = `${r.uf} · ${UF_BY_SIGLA[r.uf]?.nome || r.uf}`;
        sublabel = r.regiao;
      } else if (dimension === 'municipio') {
        key = `${r.municipio}-${r.uf}`;
        label = `${r.municipio} / ${r.uf}`;
        sublabel = `IBGE ${r.municipioCodigo}`;
      } else if (dimension === 'atividade') {
        key = r.cnaeCodigo;
        label = r.cnaeDescricao;
        sublabel = r.cnaeCodigo;
      } else {
        key = r.cboCodigo;
        label = r.cboDescricao;
        sublabel = r.cboCodigo;
      }

      const existing = grouped.get(key) || {
        key,
        label,
        sublabel,
        vinculos: 0,
        admissoes: null,
        desligamentos: null,
        saldo: null,
      };

      existing.vinculos += r.vinculosAtivos ?? 0;
      if (r.admissoes !== null) {
        existing.admissoes = (existing.admissoes ?? 0) + r.admissoes;
      }
      if (r.desligamentos !== null) {
        existing.desligamentos = (existing.desligamentos ?? 0) + r.desligamentos;
      }
      if (existing.admissoes !== null && existing.desligamentos !== null) {
        existing.saldo = existing.admissoes - existing.desligamentos;
      }

      grouped.set(key, existing);
    });

    const rows = Array.from(grouped.values());
    rows.sort((a, b) => {
      const av = (a[sortKey] ?? -Infinity) as number;
      const bv = (b[sortKey] ?? -Infinity) as number;
      return sortDir === 'desc' ? bv - av : av - bv;
    });
    return rows;
  }, [filteredRecords, dimension, sortKey, sortDir]);

  // Comitês 2027 filtered rows
  const filteredComiteRows = useMemo(() => {
    return activeComiteVersion.summaryRows.filter((r) => {
      if (comiteFilter !== 'Todos' && String(r.comiteNumero) !== comiteFilter) return false;
      if (comiteUfFilter !== 'Todos' && r.uf !== comiteUfFilter) return false;
      return true;
    });
  }, [activeComiteVersion, comiteFilter, comiteUfFilter]);

  const comiteKpis = useMemo(() => {
    let adm = 0;
    let desl = 0;
    filteredComiteRows.forEach((r) => {
      adm += r.admissoes;
      desl += r.desligamentos;
    });
    return { admissoes: adm, desligamentos: desl, saldo: adm - desl };
  }, [filteredComiteRows]);

  const comiteTableRows = useMemo(() => {
    const map = new Map<string, { label: string; sublabel?: string; admissoes: number; desligamentos: number; saldo: number }>();
    filteredComiteRows.forEach((r) => {
      let key = '';
      let label = '';
      let sublabel: string | undefined;
      if (comiteDimension === 'comite') {
        key = String(r.comiteNumero);
        label = `Comitê ${r.comiteNumero} · ${r.comiteNome}`;
      } else if (comiteDimension === 'uf') {
        key = r.uf;
        label = `${r.uf} · ${UF_BY_SIGLA[r.uf]?.nome || r.uf}`;
      } else if (comiteDimension === 'atividade') {
        const found = CNAE_CATALOG.find((c) => c.codigoNumerico === r.cnaeSubclasse);
        key = r.cnaeSubclasse;
        label = found ? found.descricao : `CNAE ${r.cnaeSubclasse}`;
        sublabel = found ? found.codigo : r.cnaeSubclasse;
      } else {
        const cleanCbo = r.cbo.replace(/\D/g, '');
        const found = CBO_CATALOG.find((c) => c.codigo.replace(/\D/g, '') === cleanCbo);
        key = cleanCbo;
        label = found ? found.titulo : `CBO ${r.cbo}`;
        sublabel = found ? found.codigo : r.cbo;
      }
      const prev = map.get(key) || { label, sublabel, admissoes: 0, desligamentos: 0, saldo: 0 };
      prev.admissoes += r.admissoes;
      prev.desligamentos += r.desligamentos;
      prev.saldo += r.saldo;
      map.set(key, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.saldo - a.saldo);
  }, [filteredComiteRows, comiteDimension]);

  const handleResetFilters = () => {
    setRegiao('Todos');
    setUf('Todos');
    setMunicipio('Todos');
    setCnaeCodigo('Todos');
    setCboCodigo('Todos');
    setCursoId('Todos');
  };

  const handleSwitchMode = (mode: QueryMode) => {
    setQueryMode(mode);
    setDimension(mode === 'ocupacao' ? 'atividade' : 'ocupacao');
  };

  const handleToggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const handleExportCsv = () => {
    if (consultTab === 'nacional') {
      const dimHeader =
        dimension === 'uf'
          ? 'UF'
          : dimension === 'municipio'
          ? 'Município'
          : dimension === 'atividade'
          ? 'Atividade (CNAE)'
          : 'Ocupação (CBO)';
      downloadCsv(
        `painel_nacional_emprego_${ano}_${dimension}.csv`,
        [dimHeader, 'Código', 'Vínculos em 31/12', 'Admissões', 'Desligamentos', 'Saldo'],
        tableRows.map((r) => [
          r.label,
          r.sublabel || '',
          r.vinculos,
          r.admissoes ?? 'Indisponível',
          r.desligamentos ?? 'Indisponível',
          r.saldo ?? 'Indisponível',
        ])
      );
    } else {
      downloadCsv(
        `painel_nacional_comites2027_${comiteDimension}.csv`,
        ['Recorte', 'Código', 'Admissões', 'Desligamentos', 'Saldo'],
        comiteTableRows.map((r) => [r.label, r.sublabel || '', r.admissoes, r.desligamentos, r.saldo])
      );
    }
  };

  const raisStatus = dataSources.find((d) => d.code === 'RAIS')?.status || 'Em implantação';
  const cagedStatus = dataSources.find((d) => d.code === 'NOVO_CAGED')?.status || 'Em implantação';

  const dimensionLabel =
    dimension === 'uf'
      ? 'UF'
      : dimension === 'municipio'
      ? 'MUNICÍPIO'
      : dimension === 'atividade'
      ? 'ATIVIDADE'
      : 'OCUPAÇÃO';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">
            ANÁLISE TERRITORIAL
          </p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Emprego e Contratações
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            Vínculos ativos da RAIS e movimento do Novo Caged por território, atividade econômica e
            ocupação. Escolha um modo de consulta, recorte o território e compare anos.
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3 shrink-0 min-w-[210px]">
          <p className="text-[10px] font-semibold tracking-[0.1em] text-[#84867E]">
            PERÍODO DE REFERÊNCIA
          </p>
          {consultTab === 'nacional' ? (
            <>
              <p className="text-[13px] font-semibold text-[#1C1D1B] mt-1 tabular-nums">
                RAIS · 31/12/{ano}
              </p>
              <p className="text-[11.5px] text-[#6B6E67] mt-0.5 tabular-nums">
                {kpis.admissoes !== null
                  ? `Novo Caged · acumulado ${ano}`
                  : `Novo Caged · indisponível em ${ano}`}
              </p>
            </>
          ) : (
            <>
              <p className="text-[13px] font-semibold text-[#1C1D1B] mt-1">
                Novo Caged · {activeComiteVersion.competencias}
              </p>
              <p className="text-[11.5px] text-[#6B6E67] mt-0.5 tabular-nums">
                {formatIntegerBR(activeComiteVersion.lineCount)} linhas · carga{' '}
                {activeComiteVersion.importedAtLabel}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Primary Segmented Switch: Consulta nacional | Comitês 2027 */}
      <div className="inline-flex items-center p-1 bg-white border border-[#E5E2D9] rounded-xl">
        <button
          type="button"
          onClick={() => setConsultTab('nacional')}
          className={`px-4 py-1.5 text-[13px] rounded-lg transition-colors whitespace-nowrap ${
            consultTab === 'nacional'
              ? 'bg-[#E6EFEA] text-[#145348] font-medium'
              : 'text-[#5B5D56] hover:text-[#1C1D1B]'
          }`}
        >
          Consulta nacional
        </button>
        <button
          type="button"
          onClick={() => setConsultTab('comites2027')}
          className={`px-4 py-1.5 text-[13px] rounded-lg transition-colors whitespace-nowrap ${
            consultTab === 'comites2027'
              ? 'bg-[#E6EFEA] text-[#145348] font-medium'
              : 'text-[#5B5D56] hover:text-[#1C1D1B]'
          }`}
        >
          Comitês 2027
        </button>
      </div>

      {consultTab === 'nacional' ? (
        <>
          {/* Query Mode Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleSwitchMode('ocupacao')}
              className={`text-left rounded-xl p-4 border transition-colors ${
                queryMode === 'ocupacao'
                  ? 'bg-[#EDF3F0] border-[#145348]'
                  : 'bg-white border-[#E5E2D9] hover:border-[#C5C1B5]'
              }`}
            >
              <p className="font-editorial text-[16px] text-[#1C1D1B]">
                Quem contrata esta ocupação?
              </p>
              <p className="text-[12.5px] text-[#5B5D56] mt-1">
                Parta de uma ocupação da CBO e veja as atividades econômicas que mais empregam.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchMode('setor')}
              className={`text-left rounded-xl p-4 border transition-colors ${
                queryMode === 'setor'
                  ? 'bg-[#EDF3F0] border-[#145348]'
                  : 'bg-white border-[#E5E2D9] hover:border-[#C5C1B5]'
              }`}
            >
              <p className="font-editorial text-[16px] text-[#1C1D1B]">
                Quais ocupações este setor contrata?
              </p>
              <p className="text-[12.5px] text-[#5B5D56] mt-1">
                Parta de uma atividade da CNAE e veja as ocupações presentes nos vínculos.
              </p>
            </button>
          </div>

          {/* Filters Card */}
          <div className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">FILTROS</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[12px] text-[#5B5D56] hover:text-[#145348] transition-colors"
              >
                Limpar filtros
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">Ano</label>
                <select
                  value={ano}
                  onChange={(e) => setAno(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  {availableYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">Região</label>
                <select
                  value={regiao}
                  onChange={(e) => {
                    setRegiao(e.target.value);
                    setUf('Todos');
                    setMunicipio('Todos');
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  <option value="Todos">Todos</option>
                  {REGIOES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">UF</label>
                <select
                  value={uf}
                  onChange={(e) => {
                    setUf(e.target.value);
                    setMunicipio('Todos');
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  <option value="Todos">Todos</option>
                  {filteredUfOptions.map((u) => (
                    <option key={u.sigla} value={u.sigla}>
                      {u.sigla} · {u.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
                  Município
                </label>
                <select
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  <option value="Todos">Todos</option>
                  {municipioOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label className="flex items-center gap-2 text-[11.5px] font-medium text-[#5B5D56] mb-1">
                  <span>Atividade (CNAE)</span>
                  {queryMode === 'setor' && (
                    <span className="text-[10px] font-semibold tracking-wider text-[#145348] bg-[#E6EFEA] px-1.5 py-0.5 rounded">
                      FOCO
                    </span>
                  )}
                </label>
                <select
                  value={cnaeCodigo}
                  onChange={(e) => setCnaeCodigo(e.target.value)}
                  className={`w-full h-10 px-3 rounded-lg bg-white text-[13px] text-[#1C1D1B] focus:outline-none ${
                    queryMode === 'setor'
                      ? 'border border-[#145348]/70 bg-[#FAFDFB]'
                      : 'border border-[#DCD8CD] focus:border-[#145348]'
                  }`}
                >
                  <option value="Todos">Todos</option>
                  {cnaeOptions.map(([code, desc]) => (
                    <option key={code} value={code}>
                      {code} · {desc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-[11.5px] font-medium text-[#5B5D56] mb-1">
                  <span>Ocupação (CBO)</span>
                  {queryMode === 'ocupacao' && (
                    <span className="text-[10px] font-semibold tracking-wider text-[#145348] bg-[#E6EFEA] px-1.5 py-0.5 rounded">
                      FOCO
                    </span>
                  )}
                </label>
                <select
                  value={cboCodigo}
                  onChange={(e) => {
                    setCboCodigo(e.target.value);
                    if (e.target.value !== 'Todos') setCursoId('Todos');
                  }}
                  className={`w-full h-10 px-3 rounded-lg bg-white text-[13px] text-[#1C1D1B] focus:outline-none ${
                    queryMode === 'ocupacao'
                      ? 'border border-[#145348]/70 bg-[#FAFDFB]'
                      : 'border border-[#DCD8CD] focus:border-[#145348]'
                  }`}
                >
                  <option value="Todos">Todos</option>
                  {cboOptions.map(([code, title]) => (
                    <option key={code} value={code}>
                      {code} · {title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
                  Curso SENAI
                </label>
                <select
                  value={cursoId}
                  onChange={(e) => {
                    setCursoId(e.target.value);
                    if (e.target.value !== 'Todos') setCboCodigo('Todos');
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  <option value="Todos">Todos</option>
                  {validatedCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Unvalidated Courses Info Line */}
          {unvalidatedCourseNames.length > 0 && (
            <div className="flex items-start gap-2 text-[12px] text-[#6B6E67] px-1">
              <Info className="w-3.5 h-3.5 text-[#84867E] mt-0.5 shrink-0" />
              <p>
                Cursos sem correspondência validada não aparecem no filtro:{' '}
                <span className="text-[#3C3F39] font-medium">
                  {unvalidatedCourseNames.join(', ')}
                </span>
                . Enquanto isso, consulte pela ocupação (CBO) em{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('cursos')}
                  className="text-[#145348] underline underline-offset-2 hover:text-[#0F3F37]"
                >
                  Cursos SENAI
                </button>
                .
              </p>
            </div>
          )}

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              title="Vínculos ativos em 31/12"
              value={kpis.vinculos !== null ? formatIntegerBR(kpis.vinculos) : 'Indisponível'}
              unavailable={kpis.vinculos === null}
              tone="sage"
              metaLeftLabel="Fonte"
              metaLeftValue="RAIS"
              metaRightLabel="Período"
              metaRightValue={`31/12/${ano}`}
            />
            <KpiCard
              title="Admissões"
              value={kpis.admissoes !== null ? formatIntegerBR(kpis.admissoes) : 'Indisponível'}
              unavailable={kpis.admissoes === null}
              tone="slate"
              metaLeftLabel="Fonte"
              metaLeftValue="Novo Caged"
              metaRightLabel="Período"
              metaRightValue={`acumulado ${ano}`}
            />
            <KpiCard
              title="Desligamentos"
              value={
                kpis.desligamentos !== null ? formatIntegerBR(kpis.desligamentos) : 'Indisponível'
              }
              unavailable={kpis.desligamentos === null}
              tone="rose"
              metaLeftLabel="Fonte"
              metaLeftValue="Novo Caged"
              metaRightLabel="Período"
              metaRightValue={`acumulado ${ano}`}
            />
            <KpiCard
              title="Saldo de empregos"
              value={kpis.saldo !== null ? formatSignedIntegerBR(kpis.saldo) : 'Indisponível'}
              unavailable={kpis.saldo === null}
              tone="amber"
              valueClassName={
                kpis.saldo !== null && kpis.saldo > 0
                  ? 'text-[#145348]'
                  : kpis.saldo !== null && kpis.saldo < 0
                  ? 'text-[#9B2C2C]'
                  : ''
              }
              metaLeftLabel="Cálculo"
              metaLeftValue="Admissões − desligamentos"
              metaRightLabel="Período"
              metaRightValue={String(ano)}
            />
          </div>

          {/* Main 2-Column Analysis Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Schematic UF Map + State Comparison */}
            <div className="lg:col-span-5 space-y-5">
              {/* MAPA POR UF */}
              <div className="bg-white border border-[#E5E2D9] rounded-xl p-5">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                    MAPA POR UF
                  </p>
                  <p className="text-[11px] text-[#7D8077]">Vínculos em 31/12 (RAIS)</p>
                </div>

                <div className="space-y-3.5">
                  {REGIOES.map((reg) => {
                    const regionUfs = UFS.filter((u) => u.regiao === reg);
                    const isMutedRegion = regiao !== 'Todos' && regiao !== reg;
                    return (
                      <div
                        key={reg}
                        className={`grid grid-cols-[76px_1fr] gap-2 items-start ${
                          isMutedRegion ? 'opacity-35' : ''
                        }`}
                      >
                        <span className="text-[10px] font-medium tracking-[0.08em] text-[#8A8D84] uppercase pt-2.5 leading-tight">
                          {reg}
                        </span>
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                          {regionUfs.map((u) => {
                            const val = mapTotalsByUf[u.sigla] || 0;
                            const ratio = maxMapUfValue > 0 ? val / maxMapUfValue : 0;
                            const isSelected = uf === u.sigla;
                            return (
                              <button
                                key={u.sigla}
                                type="button"
                                onClick={() => {
                                  if (uf === u.sigla) {
                                    setUf('Todos');
                                    setMunicipio('Todos');
                                  } else {
                                    setUf(u.sigla);
                                    setMunicipio('Todos');
                                  }
                                }}
                                title={`${u.nome}: ${formatIntegerBR(val)} vínculos`}
                                className={`rounded-md py-1.5 px-1 text-center transition-transform active:scale-95 ${getHeatTileStyle(
                                  ratio,
                                  isSelected
                                )}`}
                              >
                                <div className="text-[11.5px] font-semibold leading-tight">
                                  {u.sigla}
                                </div>
                                <div className="text-[9.5px] tabular-nums opacity-85 mt-0.5 truncate">
                                  {formatCompactBR(val)}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Color Legend */}
                <div className="mt-5 pt-3.5 border-t border-[#EFECE4]">
                  <div className="flex items-center gap-2.5 text-[10.5px] text-[#7D8077]">
                    <span>menor</span>
                    <div
                      className="flex-1 h-1.5 rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, #E2EBE7 0%, #A7C9BD 40%, #5A9A87 72%, #197461 100%)',
                      }}
                    />
                    <span>maior</span>
                  </div>
                  <p className="text-[11px] text-[#84867E] mt-2">
                    Mapa esquemático por unidade da federação. Toque em uma UF para filtrar os
                    resultados.
                  </p>
                </div>
              </div>

              {/* COMPARAÇÃO DE ESTADOS */}
              <div className="bg-white border border-[#E5E2D9] rounded-xl p-5">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                    COMPARAÇÃO DE ESTADOS
                  </p>
                  <p className="text-[11px] text-[#7D8077] tabular-nums">
                    {ano} vs {prevYear} · vínculos em 31/12
                  </p>
                </div>

                <div className="space-y-3.5">
                  {stateComparison.items.map((item) => {
                    const currPct = Math.max(2, (item.curr / stateComparison.maxVal) * 100);
                    const prevPct = Math.max(2, (item.prev / stateComparison.maxVal) * 100);
                    return (
                      <div key={item.sigla} className="space-y-1">
                        <div className="flex items-center justify-between text-[12px]">
                          <button
                            type="button"
                            onClick={() => setUf(uf === item.sigla ? 'Todos' : item.sigla)}
                            className="font-semibold text-[#1C1D1B] hover:text-[#145348]"
                          >
                            {item.sigla}
                          </button>
                          <span className="tabular-nums text-[#5B5D56]">
                            {formatIntegerBR(item.curr)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 w-full bg-[#F2F0EA] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#C4D5CE] rounded-full"
                              style={{ width: `${prevPct}%` }}
                              title={`${prevYear}: ${formatIntegerBR(item.prev)}`}
                            />
                          </div>
                          <div className="h-1.5 w-full bg-[#F2F0EA] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#145348] rounded-full"
                              style={{ width: `${currPct}%` }}
                              title={`${ano}: ${formatIntegerBR(item.curr)}`}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#EFECE4] text-[11px] text-[#7D8077] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-1.5 rounded-full bg-[#C4D5CE] inline-block" />
                    {prevYear}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-1.5 rounded-full bg-[#145348] inline-block" />
                    {ano}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: RESULTADOS Table */}
            <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                  RESULTADOS
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="inline-flex items-center p-0.5 bg-[#F4F2EC] border border-[#E5E2D9] rounded-lg">
                    {(
                      [
                        { id: 'uf', label: 'UF' },
                        { id: 'municipio', label: 'Município' },
                        { id: 'atividade', label: 'Atividade' },
                        { id: 'ocupacao', label: 'Ocupação' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDimension(tab.id)}
                        className={`px-2.5 py-1 text-[12px] rounded-md transition-colors whitespace-nowrap ${
                          dimension === tab.id
                            ? 'bg-white text-[#1C1D1B] font-medium shadow-xs'
                            : 'text-[#6B6E67] hover:text-[#1C1D1B]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#3C3F39] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFECE4] text-[11px] font-medium text-[#7D8077]">
                      <th className="py-3 px-5 font-medium">{dimensionLabel}</th>
                      <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleSort('vinculos')}
                          className="inline-flex items-center gap-1 hover:text-[#1C1D1B]"
                        >
                          Vínculos em 31/12
                          {sortKey === 'vinculos' &&
                            (sortDir === 'desc' ? (
                              <ArrowDown className="w-3 h-3 text-[#145348]" />
                            ) : (
                              <ArrowUp className="w-3 h-3 text-[#145348]" />
                            ))}
                        </button>
                      </th>
                      <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleSort('admissoes')}
                          className="inline-flex items-center gap-1 hover:text-[#1C1D1B]"
                        >
                          Admissões
                          {sortKey === 'admissoes' &&
                            (sortDir === 'desc' ? (
                              <ArrowDown className="w-3 h-3 text-[#145348]" />
                            ) : (
                              <ArrowUp className="w-3 h-3 text-[#145348]" />
                            ))}
                        </button>
                      </th>
                      <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleSort('desligamentos')}
                          className="inline-flex items-center gap-1 hover:text-[#1C1D1B]"
                        >
                          Desligamentos
                          {sortKey === 'desligamentos' &&
                            (sortDir === 'desc' ? (
                              <ArrowDown className="w-3 h-3 text-[#145348]" />
                            ) : (
                              <ArrowUp className="w-3 h-3 text-[#145348]" />
                            ))}
                        </button>
                      </th>
                      <th className="py-3 px-5 text-right font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleSort('saldo')}
                          className="inline-flex items-center gap-1 hover:text-[#1C1D1B]"
                        >
                          Saldo
                          {sortKey === 'saldo' &&
                            (sortDir === 'desc' ? (
                              <ArrowDown className="w-3 h-3 text-[#145348]" />
                            ) : (
                              <ArrowUp className="w-3 h-3 text-[#145348]" />
                            ))}
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F0EA] text-[13px]">
                    {tableRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 px-5 text-center text-[#7D8077]">
                          Nenhum vínculo encontrado para a combinação de filtros selecionada.
                        </td>
                      </tr>
                    ) : (
                      tableRows.map((row) => (
                        <tr
                          key={row.key}
                          onClick={() => {
                            if (dimension === 'uf') setUf(row.key);
                            else if (dimension === 'atividade') setCnaeCodigo(row.key);
                            else if (dimension === 'ocupacao') setCboCodigo(row.key);
                          }}
                          className="hover:bg-[#F9F8F5] transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-5 max-w-[280px]">
                            <div className="font-medium text-[#1C1D1B] leading-snug">
                              {row.label}
                            </div>
                            {row.sublabel && (
                              <div className="text-[11px] font-mono-code text-[#84867E] mt-0.5">
                                {row.sublabel}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right tabular-nums font-medium text-[#1C1D1B] whitespace-nowrap">
                            {formatIntegerBR(row.vinculos)}
                          </td>
                          <td className="py-3 px-3 text-right tabular-nums text-[#4F524B] whitespace-nowrap">
                            {formatIntegerBR(row.admissoes)}
                          </td>
                          <td className="py-3 px-3 text-right tabular-nums text-[#4F524B] whitespace-nowrap">
                            {formatIntegerBR(row.desligamentos)}
                          </td>
                          <td
                            className={`py-3 px-5 text-right tabular-nums font-medium whitespace-nowrap ${
                              row.saldo !== null && row.saldo > 0
                                ? 'text-[#145348]'
                                : row.saldo !== null && row.saldo < 0
                                ? 'text-[#9B2C2C]'
                                : 'text-[#7D8077]'
                            }`}
                          >
                            {formatSignedIntegerBR(row.saldo)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* COMITÊS 2027 TAB */
        <div className="space-y-5">
          <div className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                  RECORTE COMITÊS 2027 · NOVO CAGED
                </p>
                <p className="text-[12.5px] text-[#5B5D56] mt-0.5">
                  Versão ativa: <span className="font-medium text-[#1C1D1B]">{activeComiteVersion.label}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('comites2027')}
                className="text-[12px] text-[#145348] font-medium hover:underline"
              >
                Gerenciar carga em Comitês 2027
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
                  Comitê Técnico Setorial (1 a 6)
                </label>
                <select
                  value={comiteFilter}
                  onChange={(e) => setComiteFilter(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  <option value="Todos">Todos os comitês</option>
                  {COMITES_SETORIAIS.map((c) => (
                    <option key={c.numero} value={String(c.numero)}>
                      {c.numero} · {c.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">UF</label>
                <select
                  value={comiteUfFilter}
                  onChange={(e) => setComiteUfFilter(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                >
                  <option value="Todos">Todas as UFs</option>
                  {UFS.map((u) => (
                    <option key={u.sigla} value={u.sigla}>
                      {u.sigla} · {u.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <KpiCard
              title="Admissões (Comitês 2027)"
              value={formatIntegerBR(comiteKpis.admissoes)}
              tone="slate"
              metaLeftLabel="Fonte"
              metaLeftValue="Novo Caged"
              metaRightLabel="Competências"
              metaRightValue={activeComiteVersion.competencias}
            />
            <KpiCard
              title="Desligamentos"
              value={formatIntegerBR(comiteKpis.desligamentos)}
              tone="rose"
              metaLeftLabel="Fonte"
              metaLeftValue="Novo Caged"
              metaRightLabel="Competências"
              metaRightValue={activeComiteVersion.competencias}
            />
            <KpiCard
              title="Saldo de empregos"
              value={formatSignedIntegerBR(comiteKpis.saldo)}
              tone="amber"
              valueClassName={comiteKpis.saldo >= 0 ? 'text-[#145348]' : 'text-[#9B2C2C]'}
              metaLeftLabel="Cálculo"
              metaLeftValue="Admissões − desligamentos"
              metaRightLabel="Linhas carga"
              metaRightValue={formatIntegerBR(activeComiteVersion.lineCount)}
            />
          </div>

          <div className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                MOVIMENTAÇÃO POR RECORTE
              </p>
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center p-0.5 bg-[#F4F2EC] border border-[#E5E2D9] rounded-lg">
                  {(
                    [
                      { id: 'comite', label: 'Comitê' },
                      { id: 'uf', label: 'UF' },
                      { id: 'atividade', label: 'Atividade' },
                      { id: 'ocupacao', label: 'Ocupação' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setComiteDimension(tab.id)}
                      className={`px-2.5 py-1 text-[12px] rounded-md transition-colors whitespace-nowrap ${
                        comiteDimension === tab.id
                          ? 'bg-white text-[#1C1D1B] font-medium shadow-xs'
                          : 'text-[#6B6E67] hover:text-[#1C1D1B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#3C3F39] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0]"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EFECE4] text-[11px] font-medium text-[#7D8077]">
                    <th className="py-3 px-5">RECORTE</th>
                    <th className="py-3 px-4 text-right">Admissões</th>
                    <th className="py-3 px-4 text-right">Desligamentos</th>
                    <th className="py-3 px-5 text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EA] text-[13px]">
                  {comiteTableRows.map((row) => (
                    <tr key={row.label} className="hover:bg-[#F9F8F5]">
                      <td className="py-3 px-5">
                        <div className="font-medium text-[#1C1D1B]">{row.label}</div>
                        {row.sublabel && (
                          <div className="text-[11px] font-mono-code text-[#84867E]">
                            {row.sublabel}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-[#4F524B]">
                        {formatIntegerBR(row.admissoes)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-[#4F524B]">
                        {formatIntegerBR(row.desligamentos)}
                      </td>
                      <td
                        className={`py-3 px-5 text-right tabular-nums font-medium ${
                          row.saldo >= 0 ? 'text-[#145348]' : 'text-[#9B2C2C]'
                        }`}
                      >
                        {formatSignedIntegerBR(row.saldo)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Methodological Footnote */}
      <footer className="pt-4 border-t border-[#E5E2D9] space-y-1 text-[11.5px] text-[#7D8077] leading-relaxed">
        <p>
          <strong className="font-medium text-[#4F524B]">Fontes:</strong> RAIS (MTE/PDET) para
          vínculos em 31/12 · Novo Caged (MTE/PDET) para admissões, desligamentos e saldo. Situação
          das integrações: RAIS ({raisStatus.toLowerCase()}), NOVO_CAGED ({cagedStatus.toLowerCase()}).
        </p>
        <p>
          A atividade econômica do estabelecimento não comprova, por si só, a contratação de uma
          ocupação. Nenhum indicador desta tela é atribuído a uma empresa específica.
        </p>
        <p>
          <strong className="font-medium text-[#4F524B]">Zero registrado</strong> é diferente de{' '}
          <strong className="font-medium text-[#4F524B]">dado indisponível</strong> (a fonte não
          publica o indicador) e de{' '}
          <strong className="font-medium text-[#4F524B]">período não carregado</strong>.
        </p>
      </footer>
    </div>
  );
};
