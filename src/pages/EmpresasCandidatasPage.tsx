import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Download,
  FileCheck2,
  Info,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CNAE_CATALOG, COMITES_SETORIAIS, UFS } from '../data/referenceData';
import {
  CandidateCompany,
  CommitteeList,
  CompanyEvidence,
  EvidenceType,
  ListCompanySnapshot,
  UserProfile,
} from '../types';
import { downloadCsv } from '../utils/formatters';

interface EmpresasCandidatasPageProps {
  companies: CandidateCompany[];
  evidences: CompanyEvidence[];
  committeeLists: CommitteeList[];
  userProfile: UserProfile | null;
  initialCnaeFilter?: string;
  onClearExternalFilters?: () => void;
  onRequestSignIn: () => void;
  onAddEvidence: (input: {
    cnpj: string;
    companyName: string;
    type: EvidenceType;
    description: string;
    sourceRef: string;
  }) => Promise<void>;
  onDeleteEvidence: (id: string) => Promise<void>;
  onSaveCompaniesToList: (params: {
    targetListId: string | 'new';
    newListName?: string;
    newCommittee?: string;
    newResponsible?: string;
    companies: ListCompanySnapshot[];
  }) => Promise<void>;
}

const EVIDENCE_TYPES: EvidenceType[] = [
  'Participação em comitê anterior',
  'Vaga publicada para ocupação',
  'Parceria SENAI regional',
  'Porte industrial relevante',
  'Outro registro técnico',
];

export const EmpresasCandidatasPage: React.FC<EmpresasCandidatasPageProps> = ({
  companies,
  evidences,
  committeeLists,
  userProfile,
  initialCnaeFilter,
  onClearExternalFilters,
  onRequestSignIn,
  onAddEvidence,
  onDeleteEvidence,
  onSaveCompaniesToList,
}) => {
  const [search, setSearch] = useState('');
  const [uf, setUf] = useState('Todos');
  const [municipio, setMunicipio] = useState('Todos');
  const [cnae, setCnae] = useState('Todos');
  const [tipo, setTipo] = useState('Todas');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Drawer for company details & evidences
  const [drawerCompany, setDrawerCompany] = useState<CandidateCompany | null>(null);
  const [evType, setEvType] = useState<EvidenceType>('Parceria SENAI regional');
  const [evDesc, setEvDesc] = useState('');
  const [evSource, setEvSource] = useState('');
  const [savingEv, setSavingEv] = useState(false);

  // Modal for saving selected companies into a committee list
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [targetListId, setTargetListId] = useState<string>('new');
  const [newListName, setNewListName] = useState('');
  const [newCommittee, setNewCommittee] = useState(COMITES_SETORIAIS[0].nome);
  const [newResponsible, setNewResponsible] = useState(userProfile?.displayName || '');
  const [savingList, setSavingList] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (initialCnaeFilter) {
      setCnae(initialCnaeFilter);
      onClearExternalFilters?.();
    }
  }, [initialCnaeFilter, onClearExternalFilters]);

  useEffect(() => {
    if (userProfile?.displayName && !newResponsible) {
      setNewResponsible(userProfile.displayName);
    }
  }, [userProfile, newResponsible]);

  const municipioOptions = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => {
      if (uf !== 'Todos' && c.uf !== uf) return;
      set.add(c.municipio);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [companies, uf]);

  const cnaeOptions = useMemo(() => {
    const map = new Map<string, string>();
    CNAE_CATALOG.forEach((c) => map.set(c.codigo, c.descricao));
    companies.forEach((c) => {
      if (!map.has(c.cnaeCodigo)) map.set(c.cnaeCodigo, c.cnaeDescricao);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [companies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    return companies.filter((c) => {
      if (uf !== 'Todos' && c.uf !== uf) return false;
      if (municipio !== 'Todos' && c.municipio !== municipio) return false;
      if (cnae !== 'Todos' && c.cnaeCodigo !== cnae) return false;
      if (tipo !== 'Todas' && c.tipo !== tipo) return false;
      if (q) {
        const matchText =
          c.razaoSocial.toLowerCase().includes(q) ||
          c.nomeFantasia.toLowerCase().includes(q) ||
          c.cnpj.toLowerCase().includes(q) ||
          (qDigits.length > 0 && c.cnpj.replace(/\D/g, '').includes(qDigits));
        if (!matchText) return false;
      }
      return true;
    });
  }, [companies, search, uf, municipio, cnae, tipo]);

  const evidenceCountByCnpj = useMemo(() => {
    const map = new Map<string, number>();
    evidences.forEach((ev) => {
      map.set(ev.cnpj, (map.get(ev.cnpj) || 0) + 1);
    });
    return map;
  }, [evidences]);

  // Prioritization by local presence (units in current filter + registered evidences)
  const localPriority = useMemo(() => {
    const groups = new Map<
      string,
      {
        cnpjRaiz: string;
        razaoSocial: string;
        sampleCompany: CandidateCompany;
        units: number;
        ufs: Set<string>;
        evidenceCount: number;
      }
    >();

    filtered.forEach((c) => {
      const prev = groups.get(c.cnpjRaiz) || {
        cnpjRaiz: c.cnpjRaiz,
        razaoSocial: c.razaoSocial,
        sampleCompany: c,
        units: 0,
        ufs: new Set<string>(),
        evidenceCount: 0,
      };
      prev.units += 1;
      prev.ufs.add(c.uf);
      prev.evidenceCount += evidenceCountByCnpj.get(c.cnpj) || 0;
      groups.set(c.cnpjRaiz, prev);
    });

    return Array.from(groups.values())
      .sort((a, b) => b.evidenceCount * 3 + b.units - (a.evidenceCount * 3 + a.units))
      .slice(0, 8);
  }, [filtered, evidenceCountByCnpj]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (filtered.length > 0 && filtered.every((c) => selectedIds.has(c.id))) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((c) => c.id)));
    }
  };

  const selectedCompanies = useMemo(
    () => companies.filter((c) => selectedIds.has(c.id)),
    [companies, selectedIds]
  );

  const handleExportSelected = () => {
    const listToExport = selectedCompanies.length > 0 ? selectedCompanies : filtered;
    downloadCsv(
      'empresas_candidatas_senai.csv',
      ['Razão Social', 'Nome Fantasia', 'CNPJ', 'Município', 'UF', 'CNAE', 'Descrição CNAE', 'Tipo'],
      listToExport.map((c) => [
        c.razaoSocial,
        c.nomeFantasia,
        c.cnpj,
        c.municipio,
        c.uf,
        c.cnaeCodigo,
        c.cnaeDescricao,
        c.tipo,
      ])
    );
  };

  const handleOpenSaveModal = () => {
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    setTargetListId(committeeLists.length > 0 ? committeeLists[0].id : 'new');
    setSaveModalOpen(true);
  };

  const handleConfirmSaveToList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCompanies.length === 0) return;
    if (targetListId === 'new' && newListName.trim().length < 2) return;
    setSavingList(true);
    try {
      await onSaveCompaniesToList({
        targetListId,
        newListName: newListName.trim(),
        newCommittee,
        newResponsible: newResponsible.trim() || userProfile?.displayName || 'Equipe Técnica',
        companies: selectedCompanies.map((c) => ({
          cnpj: c.cnpj,
          razaoSocial: c.razaoSocial,
          uf: c.uf,
          municipio: c.municipio,
          cnaeCodigo: c.cnaeCodigo,
          tipo: c.tipo,
        })),
      });
      setSaveModalOpen(false);
      setNewListName('');
      setSelectedIds(new Set());
      setFeedback(`${selectedCompanies.length} estabelecimento(s) salvo(s) na lista por comitê.`);
      setTimeout(() => setFeedback(null), 4000);
    } finally {
      setSavingList(false);
    }
  };

  const handleCreateEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerCompany) return;
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    if (evDesc.trim().length < 5) return;
    setSavingEv(true);
    try {
      await onAddEvidence({
        cnpj: drawerCompany.cnpj,
        companyName: drawerCompany.razaoSocial,
        type: evType,
        description: evDesc.trim(),
        sourceRef: evSource.trim(),
      });
      setEvDesc('');
      setEvSource('');
    } finally {
      setSavingEv(false);
    }
  };

  const drawerEvidences = useMemo(() => {
    if (!drawerCompany) return [];
    return evidences.filter((ev) => ev.cnpj === drawerCompany.cnpj);
  }, [drawerCompany, evidences]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">
            COMITÊS TÉCNICOS SETORIAIS
          </p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Empresas Candidatas
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            Estabelecimentos ativos dos dados abertos do CNPJ, por localização e atividade
            econômica. Registre evidências de aderência e salve listas por comitê.
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3 shrink-0 min-w-[220px]">
          <p className="text-[10px] font-semibold tracking-[0.1em] text-[#84867E]">FONTE</p>
          <p className="text-[13px] font-semibold text-[#1C1D1B] mt-1">Dados abertos do CNPJ</p>
          <p className="text-[11.5px] text-[#6B6E67] mt-0.5">
            Integração em validação · base curada
          </p>
        </div>
      </div>

      {/* Amber Disclaimer Banner */}
      <div className="flex items-start gap-2.5 bg-[#FFF9EB] border border-[#EFE0B5] rounded-xl px-4 py-3 text-[12.5px] text-[#7A5612]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#B47B17]" />
        <p>
          Amostra de demonstração. Os estabelecimentos desta tela não substituem a base oficial do
          CNPJ. Nenhuma contratação por ocupação é atribuída a uma empresa.
        </p>
      </div>

      {feedback && (
        <div className="bg-[#E8F3EE] border border-[#B7D9CA] rounded-xl px-4 py-3 text-[13px] text-[#145348] flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-[#145348]">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">FILTROS</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setUf('Todos');
              setMunicipio('Todos');
              setCnae('Todos');
              setTipo('Todas');
            }}
            className="text-[12px] text-[#5B5D56] hover:text-[#145348]"
          >
            Limpar filtros
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
              Buscar empresa
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#84867E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Razão social, fantasia ou CNPJ"
                className="w-full h-10 pl-8 pr-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] placeholder:text-[#9A9C94] focus:outline-none focus:border-[#145348]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
              UF do estabelecimento
            </label>
            <select
              value={uf}
              onChange={(e) => {
                setUf(e.target.value);
                setMunicipio('Todos');
              }}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
            >
              <option value="Todos">Todos</option>
              {UFS.map((u) => (
                <option key={u.sigla} value={u.sigla}>
                  {u.sigla} · {u.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">Município</label>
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

          <div>
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
              Atividade (CNAE)
            </label>
            <select
              value={cnae}
              onChange={(e) => setCnae(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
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
            <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
              Matriz ou filial
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
            >
              <option value="Todas">Todas</option>
              <option value="Matriz">Matriz</option>
              <option value="Filial">Filial</option>
            </select>
          </div>
        </div>

        <p className="text-[11.5px] text-[#7D8077]">
          O filtro de UF considera a localização de cada estabelecimento, inclusive quando a matriz
          está em outro estado. A listagem não usa o indicador de emprego por empresa.
        </p>
      </div>

      {/* Main 2-column split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Establishments Table */}
        <div className="xl:col-span-8 bg-white border border-[#E5E2D9] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                ESTABELECIMENTOS
              </p>
              <span className="text-[12px] text-[#84867E] tabular-nums">
                {filtered.length} nesta página
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportSelected}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#3C3F39] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar ({selectedIds.size > 0 ? selectedIds.size : filtered.length})
              </button>
              <button
                type="button"
                disabled={selectedIds.size === 0}
                onClick={handleOpenSaveModal}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                  selectedIds.size > 0
                    ? 'bg-[#145348] text-white hover:bg-[#0F3F37]'
                    : 'bg-[#C5D3CE] text-white cursor-not-allowed'
                }`}
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Salvar em lista {selectedIds.size > 0 ? `(${selectedIds.size})` : ''}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFECE4] text-[10.5px] font-semibold tracking-[0.08em] text-[#7D8077]">
                  <th className="py-3 pl-5 pr-2 w-9">
                    <input
                      type="checkbox"
                      aria-label="Selecionar todos"
                      checked={
                        filtered.length > 0 && filtered.every((c) => selectedIds.has(c.id))
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-[#C8C4B8] accent-[#145348]"
                    />
                  </th>
                  <th className="py-3 px-3">EMPRESA</th>
                  <th className="py-3 px-3">CNPJ</th>
                  <th className="py-3 px-3">MUNICÍPIO / UF</th>
                  <th className="py-3 px-3">ATIVIDADE (CNAE)</th>
                  <th className="py-3 pr-5 pl-3 text-right">TIPO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F0EA] text-[12.5px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-5 text-center text-[#7D8077]">
                      Nenhum estabelecimento encontrado para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => {
                    const evCount = evidenceCountByCnpj.get(c.cnpj) || 0;
                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-[#F9F8F5] transition-colors align-top"
                      >
                        <td className="py-3.5 pl-5 pr-2">
                          <input
                            type="checkbox"
                            aria-label={`Selecionar ${c.razaoSocial}`}
                            checked={selectedIds.has(c.id)}
                            onChange={() => toggleSelect(c.id)}
                            className="rounded border-[#C8C4B8] accent-[#145348] mt-0.5"
                          />
                        </td>
                        <td className="py-3.5 px-3 max-w-[240px]">
                          <button
                            type="button"
                            onClick={() => setDrawerCompany(c)}
                            className="text-left group"
                          >
                            <div className="font-semibold text-[#1C1D1B] group-hover:text-[#145348] leading-snug">
                              {c.razaoSocial}
                            </div>
                            <div className="text-[11.5px] text-[#7D8077] mt-0.5">
                              {c.nomeFantasia}
                              {evCount > 0 && (
                                <span className="text-[#145348] font-medium">
                                  {' '}
                                  · {evCount} evidência{evCount > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </button>
                        </td>
                        <td className="py-3.5 px-3 font-mono-code text-[11.5px] text-[#4F524B] whitespace-nowrap">
                          {c.cnpj}
                        </td>
                        <td className="py-3.5 px-3 text-[#4F524B] whitespace-nowrap">
                          {c.municipio} / {c.uf}
                        </td>
                        <td className="py-3.5 px-3 max-w-[230px]">
                          <div className="font-mono-code text-[11.5px] font-medium text-[#2A2C28]">
                            {c.cnaeCodigo}
                          </div>
                          <div className="text-[11.5px] text-[#6B6E67] leading-snug mt-0.5">
                            {c.cnaeDescricao}
                          </div>
                        </td>
                        <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                          <span
                            className={`text-[11.5px] font-medium ${
                              c.tipo === 'Matriz' ? 'text-[#1D5B79]' : 'text-[#6B6E67]'
                            }`}
                          >
                            {c.tipo}
                          </span>
                          <div>
                            <button
                              type="button"
                              onClick={() => setDrawerCompany(c)}
                              className="text-[11px] text-[#145348] hover:underline mt-1"
                            >
                              Evidências
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Advisory & Local Presence Prioritization */}
        <div className="xl:col-span-4 bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-4">
          <div className="flex items-start gap-2.5 bg-[#FFF9EB] border border-[#EFE0B5] rounded-lg p-3.5 text-[12px] text-[#7A5612] leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B47B17]" />
            <p>
              Indicador por empresa indisponível. Nenhuma fonte autorizada informa o empregador por
              ocupação neste recorte. Priorize as candidatas pela presença local e pelas evidências
              registradas.
            </p>
          </div>

          <div className="flex items-baseline justify-between gap-2 pt-1">
            <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#7D8077]">
              PRIORIZAÇÃO POR PRESENÇA LOCAL
            </p>
            <span className="text-[11px] text-[#84867E]">unidades · evidências</span>
          </div>

          {localPriority.length === 0 ? (
            <p className="text-[12.5px] text-[#7D8077] py-4">
              Sem estabelecimentos para o recorte selecionado.
            </p>
          ) : (
            <ul className="divide-y divide-[#EFECE4]">
              {localPriority.map((item) => (
                <li key={item.cnpjRaiz} className="py-3 first:pt-1 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setDrawerCompany(item.sampleCompany)}
                    className="w-full text-left flex items-start justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-[#1C1D1B] group-hover:text-[#145348] truncate">
                        {item.razaoSocial}
                      </p>
                      <p className="text-[11.5px] text-[#7D8077] mt-0.5">
                        {Array.from(item.ufs).join(', ')} · {item.sampleCompany.porte}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums text-[12px]">
                      <span className="font-semibold text-[#1C1D1B]">{item.units} un.</span>
                      <span className="text-[#84867E]"> · </span>
                      <span className="text-[#145348] font-medium">{item.evidenceCount} ev.</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Slide-over Drawer: Company Profile & Adherence Evidences */}
      {drawerCompany && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setDrawerCompany(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E5E2D9] flex flex-col overflow-hidden">
            <div className="px-6 py-5 border-b border-[#EFECE4] flex items-start justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#7D8077]">
                  FICHA DO ESTABELECIMENTO
                </p>
                <h3 className="font-editorial text-[20px] text-[#1C1D1B] leading-snug mt-1">
                  {drawerCompany.razaoSocial}
                </h3>
                <p className="text-[12px] font-mono-code text-[#6B6E67] mt-1">
                  {drawerCompany.cnpj} · {drawerCompany.tipo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerCompany(null)}
                className="p-1.5 rounded-lg text-[#6B6E67] hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-2 gap-3 text-[12.5px] pb-5 border-b border-[#EFECE4]">
                <div>
                  <p className="text-[11px] text-[#84867E]">Localização</p>
                  <p className="font-medium text-[#1C1D1B] mt-0.5">
                    {drawerCompany.municipio} / {drawerCompany.uf}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#84867E]">Porte / Situação</p>
                  <p className="font-medium text-[#1C1D1B] mt-0.5">
                    {drawerCompany.porte} · {drawerCompany.situacao}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-[11px] text-[#84867E]">Atividade Principal (CNAE)</p>
                  <p className="font-medium text-[#1C1D1B] mt-0.5">
                    <span className="font-mono-code">{drawerCompany.cnaeCodigo}</span> —{' '}
                    {drawerCompany.cnaeDescricao}
                  </p>
                </div>
              </div>

              {/* Registered Evidences */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                    EVIDÊNCIAS DE ADERÊNCIA ({drawerEvidences.length})
                  </p>
                </div>

                {drawerEvidences.length === 0 ? (
                  <p className="text-[12.5px] text-[#7D8077] bg-[#F9F8F5] border border-[#EFECE4] rounded-lg p-3.5">
                    Nenhuma evidência registrada para este CNPJ. Utilize o formulário abaixo para
                    documentar aderência setorial.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {drawerEvidences.map((ev) => (
                      <li
                        key={ev.id}
                        className="bg-[#F9F8F5] border border-[#E5E2D9] rounded-lg p-3.5 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[12px] font-semibold text-[#145348] inline-flex items-center gap-1.5">
                            <FileCheck2 className="w-3.5 h-3.5" />
                            {ev.type}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteEvidence(ev.id)}
                            title="Remover evidência"
                            className="text-[#84867E] hover:text-[#9B2C2C] p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[12.5px] text-[#2A2C28] leading-relaxed">
                          {ev.description}
                        </p>
                        <p className="text-[11px] text-[#7D8077]">
                          Registrado por {ev.authorName}
                          {ev.sourceRef ? ` · Fonte: ${ev.sourceRef}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Add Evidence Form */}
              <form onSubmit={handleCreateEvidence} className="space-y-3 pt-4 border-t border-[#EFECE4]">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
                  REGISTRAR NOVA EVIDÊNCIA
                </p>
                <div>
                  <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
                    Tipo de evidência
                  </label>
                  <select
                    value={evType}
                    onChange={(e) => setEvType(e.target.value as EvidenceType)}
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[12.5px] text-[#1C1D1B]"
                  >
                    {EVIDENCE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
                    Descrição técnica
                  </label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={800}
                    rows={3}
                    value={evDesc}
                    onChange={(e) => setEvDesc(e.target.value)}
                    placeholder="Ex.: Empresa participou do Comitê de Alimentos em 2025 e mantém parceria de aprendizagem com SENAI SP."
                    className="w-full p-2.5 rounded-lg bg-white border border-[#DCD8CD] text-[12.5px] text-[#1C1D1B] focus:outline-none focus:border-[#145348]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[#5B5D56] mb-1">
                    Referência / Fonte (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={evSource}
                    onChange={(e) => setEvSource(e.target.value)}
                    placeholder="Ex.: Ata do comitê 2025 ou portal de carreiras"
                    className="w-full h-9 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[12.5px] text-[#1C1D1B]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingEv}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[12.5px] font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] disabled:opacity-60"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {userProfile
                    ? savingEv
                      ? 'Salvando...'
                      : 'Salvar evidência'
                    : 'Entrar com Google para registrar'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Save Companies to Committee List Modal */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setSaveModalOpen(false)}
          />
          <form
            onSubmit={handleConfirmSaveToList}
            className="relative z-10 w-full max-w-md bg-white border border-[#E5E2D9] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-editorial text-[22px] text-[#1C1D1B]">
                  Salvar em Lista por Comitê
                </h3>
                <p className="text-[12.5px] text-[#6B6E67] mt-0.5">
                  {selectedCompanies.length} estabelecimento(s) selecionado(s)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="p-1 rounded-lg text-[#6B6E67] hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">Destino</label>
              <select
                value={targetListId}
                onChange={(e) => setTargetListId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
              >
                {committeeLists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.committee})
                  </option>
                ))}
                <option value="new">+ Criar nova lista de comitê</option>
              </select>
            </div>

            {targetListId === 'new' && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                    Nome da lista
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Ex.: Candidatas Alimentos — Região Sul 2027"
                    className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                    Comitê técnico setorial
                  </label>
                  <select
                    value={newCommittee}
                    onChange={(e) => setNewCommittee(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
                  >
                    {COMITES_SETORIAIS.map((c) => (
                      <option key={c.numero} value={c.nome}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                    Responsável
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={newResponsible}
                    onChange={(e) => setNewResponsible(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="px-4 py-2 text-[12.5px] font-medium text-[#4F524B] border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingList}
                className="px-4 py-2 text-[12.5px] font-medium text-white bg-[#145348] rounded-lg hover:bg-[#0F3F37] disabled:opacity-60"
              >
                {savingList ? 'Salvando...' : 'Salvar lista'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
