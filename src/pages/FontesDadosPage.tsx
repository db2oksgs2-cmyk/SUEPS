import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react';
import { DataSourceRecord, DataSourceStatus, UserProfile } from '../types';
import { formatTodayBR } from '../utils/formatters';

interface FontesDadosPageProps {
  sources: DataSourceRecord[];
  userProfile: UserProfile | null;
  onRequestSignIn: () => void;
  onSaveSource: (
    source: Omit<DataSourceRecord, 'visibility' | 'updatedBy' | 'updatedAt'>
  ) => Promise<void>;
}

const STATUS_STYLE: Record<DataSourceStatus, string> = {
  Validada: 'bg-[#EAF5F0] text-[#145348] border-[#C5E2D6]',
  'Em implantação': 'bg-[#FFF9EB] text-[#9A6B16] border-[#EFE0B5]',
  'Não conectada': 'bg-[#F3F2EE] text-[#6B6E67] border-[#E0DDD4]',
  'Com falha': 'bg-[#FDF2F2] text-[#9B2C2C] border-[#F3C9C9]',
};

const ALL_STATUSES: DataSourceStatus[] = [
  'Validada',
  'Em implantação',
  'Não conectada',
  'Com falha',
];

export const FontesDadosPage: React.FC<FontesDadosPageProps> = ({
  sources,
  userProfile,
  onRequestSignIn,
  onSaveSource,
}) => {
  const isAdmin = userProfile?.role === 'admin';
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Register load modal state
  const [selectedCode, setSelectedCode] = useState(sources[0]?.code || 'RAIS');
  const [periods, setPeriods] = useState('');
  const [status, setStatus] = useState<DataSourceStatus>('Em implantação');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const validatedCount = sources.filter((s) => s.status === 'Validada').length;
  const pendingCount = sources.length - validatedCount;

  const openModal = (prefillSource?: DataSourceRecord) => {
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    if (!isAdmin) return;
    const target = prefillSource || sources[0];
    setSelectedCode(target.code);
    setPeriods(target.periods);
    setStatus(target.status);
    setNotes(target.notes);
    setModalOpen(true);
  };

  const handleSelectSourceInModal = (code: string) => {
    setSelectedCode(code);
    const found = sources.find((s) => s.code === code);
    if (found) {
      setPeriods(found.periods);
      setStatus(found.status);
      setNotes(found.notes);
    }
  };

  const handleRegisterLoad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const found = sources.find((s) => s.code === selectedCode);
    if (!found) return;
    setSaving(true);
    try {
      await onSaveSource({
        ...found,
        periods: periods.trim() || found.periods,
        status,
        notes: notes.trim(),
        lastUpdatedLabel: `Atualizada em ${formatTodayBR()}`,
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (source: DataSourceRecord, nextStatus: DataSourceStatus) => {
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    if (!isAdmin) return;
    await onSaveSource({
      ...source,
      status: nextStatus,
      lastUpdatedLabel: `Atualizada em ${formatTodayBR()}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">
            ADMINISTRAÇÃO
          </p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Fontes de Dados
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            Situação de cada fonte, períodos carregados, cobertura, data de atualização e falhas.
            Uma fonte só aparece como validada depois da conferência da carga.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
        >
          <Plus className="w-4 h-4" />
          Registrar carga
        </button>
      </div>

      {/* 3 Summary Counter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E2D9] rounded-xl p-5">
          <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#7D8077]">
            FONTES CADASTRADAS
          </p>
          <p className="text-[28px] font-semibold text-[#1C1D1B] tabular-nums mt-2">
            {sources.length}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2D9] rounded-xl p-5">
          <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#7D8077]">VALIDADAS</p>
          <p className="text-[28px] font-semibold text-[#145348] tabular-nums mt-2">
            {validatedCount}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2D9] rounded-xl p-5">
          <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#7D8077]">
            PENDENTES DE INTEGRAÇÃO
          </p>
          <p className="text-[28px] font-semibold text-[#1C1D1B] tabular-nums mt-2">
            {pendingCount}
          </p>
        </div>
      </div>

      {/* 3 Methodological Definitions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3.5">
          <p className="text-[12.5px] font-semibold text-[#1C1D1B]">Zero registrado</p>
          <p className="text-[12px] text-[#6B6E67] mt-0.5">
            A fonte foi carregada e o valor apurado é zero.
          </p>
        </div>
        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3.5">
          <p className="text-[12.5px] font-semibold text-[#1C1D1B]">Dado indisponível</p>
          <p className="text-[12px] text-[#6B6E67] mt-0.5">
            A fonte não publica esse indicador para o recorte.
          </p>
        </div>
        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3.5">
          <p className="text-[12.5px] font-semibold text-[#1C1D1B]">Período não carregado</p>
          <p className="text-[12px] text-[#6B6E67] mt-0.5">
            O período existe, mas ainda não foi processado no painel.
          </p>
        </div>
      </div>

      {/* 9 Data Sources Accordion List */}
      <div className="space-y-2.5">
        {sources.map((src) => {
          const isOpen = expandedCode === src.code;
          return (
            <div
              key={src.code}
              className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedCode(isOpen ? null : src.code)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors text-left"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#7D8077] mt-1 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#7D8077] mt-1 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono-code text-[13.5px] font-semibold text-[#1C1D1B]">
                        {src.code}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded border ${STATUS_STYLE[src.status]}`}
                      >
                        {src.status}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#6B6E67] mt-1 truncate">
                      {src.name} · {src.provider}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[12.5px] font-medium text-[#1C1D1B] tabular-nums">
                    {src.periods}
                  </p>
                  <p className="text-[11px] text-[#84867E] mt-0.5">{src.lastUpdatedLabel}</p>
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-[#EFECE4] bg-[#FAF9F6] px-5 py-4 pl-12 space-y-3.5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.08em] text-[#7D8077]">
                        COBERTURA
                      </p>
                      <p className="text-[#2A2C28] mt-1 leading-relaxed">{src.coverage}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.08em] text-[#7D8077]">
                        OBSERVAÇÕES DE CONFERÊNCIA
                      </p>
                      <p className="text-[#2A2C28] mt-1 leading-relaxed">{src.notes}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAE7DF]">
                    <div className="flex items-center gap-2">
                      <span className="text-[11.5px] font-medium text-[#5B5D56]">
                        Situação da fonte:
                      </span>
                      <select
                        value={src.status}
                        disabled={!isAdmin}
                        onChange={(e) =>
                          handleQuickStatusChange(src, e.target.value as DataSourceStatus)
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#DCD8CD] text-[12px] text-[#1C1D1B] disabled:opacity-60"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => openModal(src)}
                        className="text-[12px] font-medium text-[#145348] hover:underline"
                      >
                        Editar carga e períodos
                      </button>
                    ) : (
                      <span className="text-[11.5px] text-[#84867E]">
                        Alteração restrita ao perfil Administração
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Register Load Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleRegisterLoad}
            className="relative z-10 w-full max-w-md bg-white border border-[#E5E2D9] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-[22px] text-[#1C1D1B]">Registrar carga de fonte</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-[#6B6E67] hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">Fonte</label>
              <select
                value={selectedCode}
                onChange={(e) => handleSelectSourceInModal(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
              >
                {sources.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                  Períodos carregados
                </label>
                <input
                  required
                  maxLength={120}
                  value={periods}
                  onChange={(e) => setPeriods(e.target.value)}
                  placeholder="Ex.: 2022, 2023, 2024 e 2025"
                  className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                  Situação
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as DataSourceStatus)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Observações técnicas / conferência
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
                className="px-4 py-2 text-[12.5px] font-medium text-white bg-[#145348] rounded-lg hover:bg-[#0F3F37]"
              >
                {saving ? 'Salvando...' : 'Salvar registro'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
