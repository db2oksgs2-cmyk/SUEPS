import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Upload } from 'lucide-react';
import { COMITES_SETORIAIS, UF_BY_IBGE, UF_BY_SIGLA } from '../data/referenceData';
import { Comite2027Record, Comite2027Version, UserProfile } from '../types';
import {
  downloadCsv,
  formatIntegerBR,
  formatTodayBR,
  parseCsvText,
  parseNumberBR,
} from '../utils/formatters';

interface Comites2027PageProps {
  versions: Comite2027Version[];
  activeVersion: Comite2027Version;
  userProfile: UserProfile | null;
  onRequestSignIn: () => void;
  onPublishVersion: (input: {
    label: string;
    lineCount: number;
    competencias: string;
    importedAtLabel: string;
    summaryRows: Comite2027Record[];
  }) => Promise<void>;
}

const EXPECTED_COLS = [
  'comite',
  'competencia',
  'uf_codigo',
  'municipio_codigo_pdet',
  'cnae_subclasse',
  'cbo',
  'admissoes',
  'desligamentos',
  'saldo',
];

const MONTHS_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatCompetenciasRange(comps: string[]): string {
  const sorted = Array.from(new Set(comps)).sort();
  if (sorted.length === 0) return '—';
  const formatOne = (c: string) => {
    const [y, m] = c.split('-');
    const monthName = MONTHS_PT[Math.max(0, Number(m) - 1)] || m;
    return `${monthName}/${y}`;
  };
  if (sorted.length === 1) return formatOne(sorted[0]);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const [y1, m1] = first.split('-');
  const [y2, m2] = last.split('-');
  const m1Name = MONTHS_PT[Math.max(0, Number(m1) - 1)] || m1;
  const m2Name = MONTHS_PT[Math.max(0, Number(m2) - 1)] || m2;
  return y1 === y2 ? `${m1Name} a ${m2Name}/${y2}` : `${m1Name}/${y1} a ${m2Name}/${y2}`;
}

export const Comites2027Page: React.FC<Comites2027PageProps> = ({
  versions,
  activeVersion,
  userProfile,
  onRequestSignIn,
  onPublishVersion,
}) => {
  const isAdmin = userProfile?.role === 'admin';
  const [fileName, setFileName] = useState('');
  const [validationResult, setValidationResult] = useState<{
    rowsRead: number;
    rowsValid: number;
    rowsRejected: number;
    errors: string[];
    parsedRows: Comite2027Record[];
    competenciasLabel: string;
  } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishedMsg, setPublishedMsg] = useState<string | null>(null);

  const handleDownloadTemplate = () => {
    downloadCsv('modelo_comites_2027_novo_caged.csv', EXPECTED_COLS, [
      ['1', '2026-10', '35', '355030', '6201501', '212405', '1240', '980', '260'],
      ['2', '2026-10', 'PR', '410690', '1011201', '848510', '890', '740', '150'],
      ['3', '2026-11', 'BA', '292740', '3511501', '214305', '610', '480', '130'],
    ]);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPublishedMsg(null);
    if (!file) {
      setFileName('');
      setValidationResult(null);
      return;
    }
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseCsvText(text);

    const errors: string[] = [];
    const parsedRows: Comite2027Record[] = [];
    const competencias: string[] = [];

    const missingHeaders = EXPECTED_COLS.filter((col) => !parsed.headers.includes(col));
    if (missingHeaders.length > 0) {
      setValidationResult({
        rowsRead: parsed.rows.length,
        rowsValid: 0,
        rowsRejected: parsed.rows.length || 1,
        errors: [`Colunas obrigatórias ausentes: ${missingHeaders.join(', ')}.`],
        parsedRows: [],
        competenciasLabel: '—',
      });
      return;
    }

    parsed.rows.forEach((row, idx) => {
      const lineNum = idx + 2;
      const rawComite = (row.comite || '').trim();
      const matchedComite =
        COMITES_SETORIAIS.find((c) => String(c.numero) === rawComite) ||
        COMITES_SETORIAIS.find((c) => c.nome.toLowerCase() === rawComite.toLowerCase());

      const comp = (row.competencia || '').trim();
      const compValid = /^\d{4}-(0[1-9]|1[0-2])$/.test(comp);

      const rawUf = (row.uf_codigo || '').trim().toUpperCase();
      const matchedUf = UF_BY_SIGLA[rawUf] || UF_BY_IBGE[rawUf];

      const cnaeDigits = (row.cnae_subclasse || '').trim();
      const cboDigits = (row.cbo || '').trim();
      const adm = parseNumberBR(row.admissoes);
      const desl = parseNumberBR(row.desligamentos);
      const saldo = parseNumberBR(row.saldo);

      if (!matchedComite) {
        errors.push(`Linha ${lineNum}: comitê inválido ("${rawComite}"). Aceita 1 a 6 ou nome oficial.`);
        return;
      }
      if (!compValid) {
        errors.push(`Linha ${lineNum}: competência inválida ("${comp}"). Use AAAA-MM.`);
        return;
      }
      if (!matchedUf) {
        errors.push(`Linha ${lineNum}: uf_codigo inválido ("${rawUf}"). Use IBGE ou sigla.`);
        return;
      }
      if (!/^\d{5,7}$/.test(cnaeDigits) || !/^\d{6}$/.test(cboDigits)) {
        errors.push(`Linha ${lineNum}: cnae_subclasse e cbo devem conter apenas dígitos.`);
        return;
      }
      if (adm === null || desl === null || saldo === null) {
        errors.push(`Linha ${lineNum}: admissões, desligamentos e saldo devem ser numéricos.`);
        return;
      }
      if (Math.round(adm - desl) !== Math.round(saldo)) {
        errors.push(
          `Linha ${lineNum}: saldo (${saldo}) diverge de admissões − desligamentos (${adm - desl}).`
        );
        return;
      }

      competencias.push(comp);
      parsedRows.push({
        comiteNumero: matchedComite.numero,
        comiteNome: matchedComite.nome,
        competencia: comp,
        uf: matchedUf.sigla,
        municipioCodigoPdet: (row.municipio_codigo_pdet || '').trim(),
        cnaeSubclasse: cnaeDigits,
        cbo: cboDigits,
        admissoes: Math.round(adm),
        desligamentos: Math.round(desl),
        saldo: Math.round(saldo),
      });
    });

    setValidationResult({
      rowsRead: parsed.rows.length,
      rowsValid: parsedRows.length,
      rowsRejected: errors.length,
      errors,
      parsedRows,
      competenciasLabel: formatCompetenciasRange(competencias),
    });
  };

  const handlePublish = async () => {
    if (!validationResult || validationResult.rowsRejected > 0 || validationResult.rowsValid === 0) {
      return;
    }
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    if (!isAdmin) return;

    setPublishing(true);
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      await onPublishVersion({
        label: `Novo Caged · ${validationResult.competenciasLabel} · carga de ${todayIso}`,
        lineCount: validationResult.rowsValid,
        competencias: validationResult.competenciasLabel,
        importedAtLabel: formatTodayBR(),
        summaryRows: validationResult.parsedRows.slice(0, 150),
      });
      setPublishedMsg('Nova versão validada e ativada para a aba Comitês 2027.');
      setValidationResult(null);
      setFileName('');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">ADMINISTRAÇÃO</p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Comitês 2027
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            Carga do arquivo tratado do Novo Caged usada apenas na aba Comitês 2027. O arquivo é
            validado por inteiro antes da troca: se uma linha falhar, a versão ativa continua a
            mesma.
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3 shrink-0 min-w-[260px]">
          <p className="text-[10px] font-semibold tracking-[0.1em] text-[#84867E]">VERSÃO ATIVA</p>
          <p className="text-[12.5px] font-semibold text-[#1C1D1B] mt-1">{activeVersion.label}</p>
          <p className="text-[11.5px] text-[#6B6E67] mt-0.5 tabular-nums">
            {formatIntegerBR(activeVersion.lineCount)} linhas · {activeVersion.competencias}
          </p>
        </div>
      </div>

      {/* Treated File Upload Card */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
            ARQUIVO TRATADO
          </p>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1C1D1B] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0]"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar modelo
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCD8CD] bg-[#FAF9F6] hover:bg-[#F1EFE8] text-[13px] font-medium text-[#1C1D1B] cursor-pointer">
            <Upload className="w-4 h-4 text-[#145348]" />
            <span>Escolher arquivo</span>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <span className="text-[12.5px] text-[#6B6E67]">
            {fileName || 'Nenhum arquivo escolhido'}
          </span>
        </div>

        <p className="text-[12px] text-[#6B6E67] leading-relaxed">
          CSV em UTF-8 com BOM e delimitador ponto e vírgula. O arquivo é validado integralmente
          antes de substituir a versão ativa; em caso de rejeição, nenhuma linha é gravada.
        </p>

        <div className="flex flex-wrap gap-1.5">
          {EXPECTED_COLS.map((col) => (
            <code
              key={col}
              className="font-mono-code text-[11px] px-2 py-0.5 rounded bg-[#F4F2EC] border border-[#E5E2D9] text-[#2A2C28]"
            >
              {col}
            </code>
          ))}
        </div>

        <p className="text-[11.5px] text-[#7D8077] leading-relaxed">
          <code className="font-mono-code text-[#2A2C28]">comite</code> aceita o número (1 a 6) ou
          o nome do comitê · <code className="font-mono-code text-[#2A2C28]">competencia</code> em
          AAAA-MM · <code className="font-mono-code text-[#2A2C28]">uf_codigo</code> aceita o
          código do IBGE ou a sigla ·{' '}
          <code className="font-mono-code text-[#2A2C28]">cnae_subclasse</code> e{' '}
          <code className="font-mono-code text-[#2A2C28]">cbo</code> em dígitos ·{' '}
          <code className="font-mono-code text-[#2A2C28]">saldo</code> é conferido contra admissões
          menos desligamentos.
        </p>
      </div>

      {/* Atomic Validation Feedback */}
      {validationResult && validationResult.rowsRejected > 0 && (
        <div className="bg-[#FDF4F4] border border-[#EFC8C8] rounded-xl p-5 space-y-2 text-[#9B2C2C]">
          <div className="flex items-center gap-2 font-semibold text-[13.5px]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Carga não aplicada</span>
          </div>
          <p className="text-[12.5px]">
            Há linhas com problema de leitura. Nada foi gravado e a versão ativa anterior continua
            valendo.
          </p>
          <p className="text-[12px] tabular-nums">
            {validationResult.rowsRead} linhas lidas · {validationResult.rowsValid} válidas ·{' '}
            {validationResult.rowsRejected} rejeitadas.
          </p>
          <ul className="pt-2 border-t border-[#F3D4D4] text-[12px] space-y-1">
            {validationResult.errors.slice(0, 6).map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {validationResult && validationResult.rowsRejected === 0 && validationResult.rowsValid > 0 && (
        <div className="bg-[#EAF5F0] border border-[#C5E2D6] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-[#145348] space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[13.5px]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Arquivo validado integralmente</span>
            </div>
            <p className="text-[12.5px] tabular-nums">
              {validationResult.rowsRead} linhas lidas · {validationResult.rowsValid} válidas · 0
              rejeitadas · Competências: {validationResult.competenciasLabel}.
            </p>
          </div>
          <button
            type="button"
            disabled={publishing || (Boolean(userProfile) && !isAdmin)}
            onClick={handlePublish}
            className="px-4 py-2 text-[12.5px] font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] disabled:opacity-50 whitespace-nowrap"
          >
            {!userProfile
              ? 'Entrar como Admin para ativar'
              : !isAdmin
              ? 'Requer perfil Administração'
              : publishing
              ? 'Ativando versão...'
              : 'Ativar nova versão'}
          </button>
        </div>
      )}

      {publishedMsg && (
        <div className="flex items-center gap-2 bg-[#EAF5F0] border border-[#C5E2D6] rounded-xl px-4 py-3 text-[13px] text-[#145348]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{publishedMsg}</span>
        </div>
      )}

      {/* Version History Table */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EFECE4]">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
            HISTÓRICO DE VERSÕES
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFECE4] text-[10.5px] font-semibold tracking-[0.08em] text-[#7D8077]">
                <th className="py-3 px-5">CARGA</th>
                <th className="py-3 px-4">SITUAÇÃO</th>
                <th className="py-3 px-4 text-right">LINHAS</th>
                <th className="py-3 px-4">COMPETÊNCIAS</th>
                <th className="py-3 px-5 text-right">IMPORTADA EM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EA] text-[13px]">
              {versions.map((v) => (
                <tr key={v.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-5 font-medium text-[#1C1D1B]">{v.label}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[11.5px] font-medium px-2.5 py-0.5 rounded border ${
                        v.status === 'Ativa'
                          ? 'bg-[#EAF5F0] text-[#145348] border-[#C5E2D6]'
                          : 'bg-[#F3F2EE] text-[#6B6E67] border-[#E0DDD4]'
                      }`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-medium text-[#1C1D1B]">
                    {formatIntegerBR(v.lineCount)}
                  </td>
                  <td className="py-3.5 px-4 text-[#4F524B]">{v.competencias}</td>
                  <td className="py-3.5 px-5 text-right tabular-nums text-[#5B5D56]">
                    {v.importedAtLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
