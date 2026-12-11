import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Download, Plus, Trash2, X } from 'lucide-react';
import { COMITES_SETORIAIS } from '../data/referenceData';
import { CommitteeList, CommitteeListStatus, NavSectionId, UserProfile } from '../types';
import { downloadCsv } from '../utils/formatters';

interface ListasComitePageProps {
  lists: CommitteeList[];
  userProfile: UserProfile | null;
  onRequestSignIn: () => void;
  onNavigate: (section: NavSectionId) => void;
  onCreateList: (input: {
    name: string;
    committee: string;
    responsible: string;
    status: CommitteeListStatus;
    notes: string;
  }) => Promise<void>;
  onUpdateListStatus: (id: string, status: CommitteeListStatus) => Promise<void>;
  onRemoveCompanyFromList: (listId: string, cnpj: string) => Promise<void>;
  onDeleteList: (id: string) => Promise<void>;
}

const STATUS_OPTIONS: CommitteeListStatus[] = [
  'Em levantamento',
  'Em análise',
  'Validada',
  'Arquivada',
];

export const ListasComitePage: React.FC<ListasComitePageProps> = ({
  lists,
  userProfile,
  onRequestSignIn,
  onNavigate,
  onCreateList,
  onUpdateListStatus,
  onRemoveCompanyFromList,
  onDeleteList,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [committee, setCommittee] = useState(COMITES_SETORIAIS[0].nome);
  const [responsible, setResponsible] = useState(userProfile?.displayName || '');
  const [status, setStatus] = useState<CommitteeListStatus>('Em levantamento');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleOpenNew = () => {
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    setResponsible(userProfile.displayName || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setSaving(true);
    try {
      await onCreateList({
        name: name.trim(),
        committee,
        responsible: responsible.trim() || userProfile?.displayName || 'Equipe Técnica',
        status,
        notes: notes.trim(),
      });
      setModalOpen(false);
      setName('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  const handleExportList = (list: CommitteeList) => {
    downloadCsv(
      `lista_comite_${list.name.toLowerCase().replace(/\s+/g, '_')}.csv`,
      ['Lista', 'Comitê', 'Razão Social', 'CNPJ', 'Município', 'UF', 'CNAE', 'Tipo'],
      list.companies.map((c) => [
        list.name,
        list.committee,
        c.razaoSocial,
        c.cnpj,
        c.municipio,
        c.uf,
        c.cnaeCodigo,
        c.tipo,
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">
            COMITÊS TÉCNICOS SETORIAIS
          </p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Listas por Comitê
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            Agrupe as empresas candidatas por comitê, registre o responsável e acompanhe o status da
            análise.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
        >
          <Plus className="w-4 h-4" />
          Nova lista
        </button>
      </div>

      {/* Lists Content or Exact Empty State */}
      {lists.length === 0 ? (
        <div className="bg-white border border-[#E5E2D9] rounded-xl px-6 py-12 text-center space-y-3">
          <p className="text-[13.5px] text-[#6B6E67]">
            Nenhuma lista criada. Selecione empresas em{' '}
            <button
              type="button"
              onClick={() => onNavigate('empresas')}
              className="text-[#145348] font-medium hover:underline"
            >
              Empresas Candidatas
            </button>{' '}
            e salve em uma lista de comitê.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {lists.map((list) => {
            const isExpanded = expandedId === list.id;
            const isLocked = list.status === 'Arquivada' && userProfile?.role !== 'admin';
            return (
              <div
                key={list.id}
                className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden"
              >
                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : list.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#7D8077] mt-1 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#7D8077] mt-1 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#7D8077] uppercase">
                        {list.committee}
                      </p>
                      <h3 className="font-editorial text-[20px] text-[#1C1D1B] leading-snug mt-0.5">
                        {list.name}
                      </h3>
                      <p className="text-[12px] text-[#6B6E67] mt-1">
                        Responsável: <span className="text-[#2A2C28]">{list.responsible}</span> ·{' '}
                        <span className="tabular-nums font-medium text-[#2A2C28]">
                          {list.companies.length} estabelecimento(s)
                        </span>
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <select
                      aria-label="Status da lista"
                      value={list.status}
                      disabled={isLocked}
                      onChange={(e) =>
                        onUpdateListStatus(list.id, e.target.value as CommitteeListStatus)
                      }
                      className="h-9 px-3 rounded-lg bg-[#F9F8F5] border border-[#DCD8CD] text-[12px] font-medium text-[#1C1D1B] disabled:opacity-60"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleExportList(list)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#3C3F39] border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteList(list.id)}
                      title="Excluir lista"
                      className="p-2 text-[#7D8077] hover:text-[#9B2C2C] rounded-lg hover:bg-[#F9F8F5]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#EFECE4] bg-[#FAF9F6] px-5 py-4 space-y-3">
                    {list.notes && (
                      <p className="text-[12.5px] text-[#5B5D56]">
                        <strong className="font-medium text-[#2A2C28]">Observações:</strong>{' '}
                        {list.notes}
                      </p>
                    )}

                    {list.companies.length === 0 ? (
                      <p className="text-[12.5px] text-[#7D8077]">
                        Nenhum estabelecimento vinculado ainda. Vá para{' '}
                        <button
                          type="button"
                          onClick={() => onNavigate('empresas')}
                          className="text-[#145348] underline"
                        >
                          Empresas Candidatas
                        </button>{' '}
                        para selecionar empresas.
                      </p>
                    ) : (
                      <div className="overflow-x-auto bg-white border border-[#E5E2D9] rounded-lg">
                        <table className="w-full text-left border-collapse text-[12.5px]">
                          <thead>
                            <tr className="border-b border-[#EFECE4] text-[10.5px] text-[#7D8077]">
                              <th className="py-2.5 px-4">EMPRESA</th>
                              <th className="py-2.5 px-3">CNPJ</th>
                              <th className="py-2.5 px-3">LOCAL</th>
                              <th className="py-2.5 px-3">CNAE</th>
                              <th className="py-2.5 px-4 text-right">AÇÃO</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2F0EA]">
                            {list.companies.map((c) => (
                              <tr key={c.cnpj}>
                                <td className="py-2.5 px-4 font-medium text-[#1C1D1B]">
                                  {c.razaoSocial}
                                </td>
                                <td className="py-2.5 px-3 font-mono-code text-[11.5px] text-[#4F524B]">
                                  {c.cnpj}
                                </td>
                                <td className="py-2.5 px-3 text-[#4F524B]">
                                  {c.municipio} / {c.uf}
                                </td>
                                <td className="py-2.5 px-3 font-mono-code text-[11.5px] text-[#6B6E67]">
                                  {c.cnaeCodigo}
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  {!isLocked && (
                                    <button
                                      type="button"
                                      onClick={() => onRemoveCompanyFromList(list.id, c.cnpj)}
                                      className="text-[11.5px] text-[#9B2C2C] hover:underline"
                                    >
                                      Remover
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create New List Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md bg-white border border-[#E5E2D9] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-[22px] text-[#1C1D1B]">Nova lista por comitê</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-[#6B6E67] hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Nome da lista
              </label>
              <input
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Comitê TI — Indústria Sudeste"
                className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Comitê técnico setorial
              </label>
              <select
                value={committee}
                onChange={(e) => setCommittee(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
              >
                {COMITES_SETORIAIS.map((c) => (
                  <option key={c.numero} value={c.nome}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                  Responsável
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={responsible}
                  onChange={(e) => setResponsible(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                  Status inicial
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CommitteeListStatus)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Observações (opcional)
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Critérios de priorização ou escopo territorial do comitê."
                className="w-full p-2.5 rounded-lg border border-[#DCD8CD] text-[13px]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-[12.5px] font-medium text-[#4F524B] border border-[#DCD8CD] rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-[12.5px] font-medium text-white bg-[#145348] rounded-lg hover:bg-[#0F3F37] disabled:opacity-60"
              >
                {saving ? 'Criando...' : 'Criar lista'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
