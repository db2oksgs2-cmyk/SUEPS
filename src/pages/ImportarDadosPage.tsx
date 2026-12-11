import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Upload } from 'lucide-react';
import { UF_BY_SIGLA } from '../data/referenceData';
import { ImportBatch, ImportType, UserProfile } from '../types';
import { downloadCsv, parseCsvText, parseNumberBR } from '../utils/formatters';

interface ImportarDadosPageProps {
  importBatches: ImportBatch[];
  userProfile: UserProfile | null;
  onRequestSignIn: () => void;
  onCommitImport: (input: {
    importType: ImportType;
    fileName: string;
    sourceCode: string;
    year: number;
    replaceExisting: boolean;
    rowsRead: number;
    rowsValid: number;
    rowsRejected: number;
    records: Record<string, unknown>[];
  }) => Promise<void>;
}

const IMPORT_CONFIGS: Record<
  ImportType,
  {
    title: string;
    description: string;
    columns: string[];
    defaultSource: string;
    templateFilename: string;
    templateRows: string[][];
  }
> = {
  emprego: {
    title: 'Indicadores de emprego',
    description:
      'Vínculos da RAIS e movimento do Novo Caged por ano, território, atividade e ocupação.',
    columns: [
      'fonte',
      'ano',
      'uf',
      'municipio',
      'municipio_codigo',
      'cnae_codigo',
      'cnae_descricao',
      'cbo_codigo',
      'cbo_descricao',
      'vinculos_ativos',
      'admissoes',
      'desligamentos',
      'periodo_incompleto',
    ],
    defaultSource: 'RAIS',
    templateFilename: 'modelo_indicadores_emprego.csv',
    templateRows: [
      [
        'RAIS+NOVO_CAGED',
        '2025',
        'SP',
        'São Paulo',
        '3550308',
        '6201-5/01',
        'Desenvolvimento de programas de computador sob encomenda',
        '2124-05',
        'Analista de desenvolvimento de sistemas',
        '185.420',
        '62.140',
        '51.890',
        'nao',
      ],
      [
        'RAIS+NOVO_CAGED',
        '2025',
        'MG',
        'Belo Horizonte',
        '3106200',
        '3511-5/01',
        'Geração de energia elétrica',
        '2143-05',
        'Engenheiro eletricista',
        '42.180',
        '9.820',
        '7.410',
        'nao',
      ],
    ],
  },
  cnpj: {
    title: 'Empresas (CNPJ)',
    description:
      'Estabelecimentos ativos com atividade principal, município e matriz ou filial.',
    columns: [
      'cnpj',
      'razao_social',
      'nome_fantasia',
      'uf',
      'municipio',
      'cnae_codigo',
      'cnae_descricao',
      'tipo',
      'porte',
    ],
    defaultSource: 'CNPJ',
    templateFilename: 'modelo_empresas_cnpj.csv',
    templateRows: [
      [
        '12.345.678/0001-99',
        'INDUSTRIA MODELO DE AUTOMACAO LTDA',
        'Modelo Automação',
        'PR',
        'Curitiba',
        '2823-2/00',
        'Fabricação de máquinas e aparelhos de refrigeração e ventilação',
        'Matriz',
        'Grande porte',
      ],
    ],
  },
  pib: {
    title: 'PIB territorial',
    description:
      'PIB e valor adicionado por atividade, conforme Contas Regionais e PIB dos Municípios.',
    columns: [
      'ano',
      'territorio',
      'territorio_nome',
      'atividade_economica',
      'valor_adicionado_mil',
      'pib_total_mil',
      'fonte',
    ],
    defaultSource: 'PIB_MUN',
    templateFilename: 'modelo_pib_territorial.csv',
    templateRows: [
      [
        '2023',
        'SP',
        'São Paulo (SP)',
        'Indústrias de transformação',
        '598.412.000',
        '3.444.814.000',
        'CONTAS_REGIONAIS',
      ],
    ],
  },
};

export const ImportarDadosPage: React.FC<ImportarDadosPageProps> = ({
  importBatches,
  userProfile,
  onRequestSignIn,
  onCommitImport,
}) => {
  const isAdmin = userProfile?.role === 'admin';
  const [importType, setImportType] = useState<ImportType>('emprego');
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [fileName, setFileName] = useState<string>('');
  const [preview, setPreview] = useState<{
    rowsRead: number;
    validRecords: Record<string, unknown>[];
    errors: string[];
    detectedYear: number;
    detectedSource: string;
  } | null>(null);
  const [committing, setCommitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const config = IMPORT_CONFIGS[importType];

  const handleDownloadTemplate = () => {
    downloadCsv(config.templateFilename, config.columns, config.templateRows);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSuccessMsg(null);
    if (!file) {
      setFileName('');
      setPreview(null);
      return;
    }
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseCsvText(text);

    if (parsed.rows.length > 5000) {
      setPreview({
        rowsRead: parsed.rows.length,
        validRecords: [],
        errors: ['Arquivo excede o limite de 5.000 linhas por carga. Divida por ano ou por UF.'],
        detectedYear: 2025,
        detectedSource: config.defaultSource,
      });
      return;
    }

    const errors: string[] = [];
    const validRecords: Record<string, unknown>[] = [];
    let detectedYear = importType === 'pib' ? 2023 : 2025;
    let detectedSource = config.defaultSource;

    parsed.rows.forEach((row, index) => {
      const lineNum = index + 2;
      if (importType === 'emprego') {
        const ano = parseNumberBR(row.ano);
        const uf = (row.uf || '').trim().toUpperCase();
        if (!ano || ano < 2000 || ano > 2035) {
          errors.push(`Linha ${lineNum}: ano inválido ("${row.ano || ''}").`);
          return;
        }
        if (!UF_BY_SIGLA[uf]) {
          errors.push(`Linha ${lineNum}: UF inválida ("${row.uf || ''}").`);
          return;
        }
        const vinculos = parseNumberBR(row.vinculos_ativos);
        const adm = parseNumberBR(row.admissoes);
        const desl = parseNumberBR(row.desligamentos);
        detectedYear = Math.round(ano);
        if (row.fonte) detectedSource = row.fonte.trim().toUpperCase().slice(0, 40);

        validRecords.push({
          ano: detectedYear,
          uf,
          regiao: UF_BY_SIGLA[uf].regiao,
          municipio: (row.municipio || UF_BY_SIGLA[uf].nome).trim(),
          municipioCodigo: (row.municipio_codigo || '0000000').trim(),
          cnaeCodigo: (row.cnae_codigo || '0000-0/00').trim(),
          cnaeDescricao: (row.cnae_descricao || 'Atividade importada').trim(),
          cboCodigo: (row.cbo_codigo || '0000-00').trim(),
          cboDescricao: (row.cbo_descricao || 'Ocupação importada').trim(),
          vinculosAtivos: vinculos,
          admissoes: adm,
          desligamentos: desl,
          fonte: row.fonte?.toUpperCase().includes('CAGED') ? 'RAIS+NOVO_CAGED' : 'RAIS',
        });
      } else if (importType === 'cnpj') {
        const cnpj = (row.cnpj || '').trim();
        const razao = (row.razao_social || '').trim();
        const uf = (row.uf || '').trim().toUpperCase();
        if (cnpj.replace(/\D/g, '').length < 14 || !razao || !UF_BY_SIGLA[uf]) {
          errors.push(`Linha ${lineNum}: verifique CNPJ (14 dígitos), razão social e UF.`);
          return;
        }
        validRecords.push({
          cnpj,
          cnpjRaiz: cnpj.replace(/\D/g, '').slice(0, 8),
          razaoSocial: razao,
          nomeFantasia: (row.nome_fantasia || razao).trim(),
          uf,
          municipio: (row.municipio || UF_BY_SIGLA[uf].nome).trim(),
          cnaeCodigo: (row.cnae_codigo || '0000-0/00').trim(),
          cnaeDescricao: (row.cnae_descricao || 'Atividade importada').trim(),
          tipo: row.tipo?.toLowerCase().includes('filial') ? 'Filial' : 'Matriz',
          porte: (row.porte || 'Não informado').trim(),
        });
      } else {
        const ano = parseNumberBR(row.ano);
        const va = parseNumberBR(row.valor_adicionado_mil);
        const pib = parseNumberBR(row.pib_total_mil);
        const terr = (row.territorio || '').trim().toUpperCase();
        if (!ano || va === null || pib === null || !terr) {
          errors.push(`Linha ${lineNum}: verifique ano, território, valor adicionado e PIB total.`);
          return;
        }
        detectedYear = Math.round(ano);
        validRecords.push({
          ano: detectedYear,
          territorio: terr,
          territorioNome: (row.territorio_nome || terr).trim(),
          atividadeEconomica: (row.atividade_economica || 'Atividade geral').trim(),
          valorAdicionadoMil: Math.round(va),
          pibTotalMil: Math.round(pib),
          fonte: row.fonte?.toUpperCase().includes('CONTAS') ? 'CONTAS_REGIONAIS' : 'PIB_MUN',
        });
      }
    });

    setPreview({
      rowsRead: parsed.rows.length,
      validRecords,
      errors,
      detectedYear,
      detectedSource,
    });
  };

  const handleConfirmImport = async () => {
    if (!preview || preview.validRecords.length === 0) return;
    if (!userProfile) {
      onRequestSignIn();
      return;
    }
    if (!isAdmin) return;
    setCommitting(true);
    try {
      await onCommitImport({
        importType,
        fileName: fileName || 'arquivo.csv',
        sourceCode: preview.detectedSource,
        year: preview.detectedYear,
        replaceExisting,
        rowsRead: preview.rowsRead,
        rowsValid: preview.validRecords.length,
        rowsRejected: preview.errors.length,
        records: preview.validRecords.slice(0, 200),
      });
      setSuccessMsg(
        `Carga gravada com sucesso: ${preview.validRecords.length} registro(s) aplicados e período registrado em Fontes de Dados.`
      );
      setPreview(null);
      setFileName('');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-[#E5E2D9] max-w-2xl">
        <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">ADMINISTRAÇÃO</p>
        <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
          Importar dados
        </h2>
        <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
          Carregue as tabelas já tratadas para substituir a amostra de demonstração. A carga valida
          o arquivo antes de gravar, registra o período em Fontes de Dados e atualiza a data da
          fonte.
        </p>
      </div>

      {/* 3 Import Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['emprego', 'cnpj', 'pib'] as ImportType[]).map((type) => {
          const item = IMPORT_CONFIGS[type];
          const active = importType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => {
                setImportType(type);
                setPreview(null);
                setFileName('');
                setSuccessMsg(null);
              }}
              className={`text-left rounded-xl p-4 border transition-colors ${
                active
                  ? 'bg-[#EDF3F0] border-[#145348]'
                  : 'bg-white border-[#E5E2D9] hover:border-[#C5C1B5]'
              }`}
            >
              <p className="text-[13.5px] font-semibold text-[#1C1D1B]">{item.title}</p>
              <p className="text-[12px] text-[#5B5D56] leading-relaxed mt-1">{item.description}</p>
            </button>
          );
        })}
      </div>

      {/* Expected Columns Card */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
              COLUNAS ESPERADAS
            </p>
            <p className="text-[12.5px] text-[#5B5D56] mt-1">
              Cabeçalho na primeira linha, separador vírgula, ponto e vírgula ou tabulação.
              Maiúsculas e acentos no nome da coluna não importam.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium text-[#1C1D1B] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar modelo
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {config.columns.map((col) => (
            <code
              key={col}
              className="font-mono-code text-[11px] px-2 py-0.5 rounded bg-[#F4F2EC] border border-[#E5E2D9] text-[#2A2C28]"
            >
              {col}
            </code>
          ))}
        </div>

        <p className="text-[11.5px] text-[#7D8077]">
          Os rótulos usados nas tabelas são montados a partir do código e da descrição. Números
          aceitam <code className="font-mono-code text-[#2A2C28]">4.820</code> e{' '}
          <code className="font-mono-code text-[#2A2C28]">4.820,50</code>; datas no formato{' '}
          <code className="font-mono-code text-[#2A2C28]">dd/mm/aaaa</code>.
        </p>
      </div>

      {/* File Upload Card */}
      <div className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-4">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">ARQUIVO</p>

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

        <p className="text-[11.5px] text-[#7D8077]">
          CSV de até 5.000 linhas por arquivo. Acima disso, divida por ano ou por UF.
        </p>

        <label className="flex items-start gap-2.5 text-[12.5px] text-[#2A2C28] cursor-pointer">
          <input
            type="checkbox"
            checked={replaceExisting}
            onChange={(e) => setReplaceExisting(e.target.checked)}
            className="mt-0.5 rounded border-[#C8C4B8] accent-[#145348]"
          />
          <span>
            Substituir os registros do mesmo ano e fonte antes de carregar. Use quando o arquivo é a
            versão definitiva do período; sem isso, os registros são acrescentados aos existentes.
          </span>
        </label>

        {/* Validation Preview */}
        {preview && (
          <div className="pt-4 border-t border-[#EFECE4] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg p-4">
              <div className="text-[12.5px] space-y-0.5 tabular-nums">
                <p className="font-semibold text-[#1C1D1B]">Resumo da validação</p>
                <p className="text-[#5B5D56]">
                  {preview.rowsRead} linha(s) lida(s) ·{' '}
                  <span className="text-[#145348] font-medium">
                    {preview.validRecords.length} válida(s)
                  </span>{' '}
                  ·{' '}
                  <span className={preview.errors.length > 0 ? 'text-[#9B2C2C] font-medium' : ''}>
                    {preview.errors.length} rejeitada(s)
                  </span>
                </p>
              </div>
              <button
                type="button"
                disabled={committing || preview.validRecords.length === 0 || (Boolean(userProfile) && !isAdmin)}
                onClick={handleConfirmImport}
                className="px-4 py-2 text-[12.5px] font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] disabled:opacity-50"
              >
                {!userProfile
                  ? 'Entrar como Admin para importar'
                  : !isAdmin
                  ? 'Requer perfil Administração'
                  : committing
                  ? 'Gravando carga...'
                  : 'Confirmar importação'}
              </button>
            </div>

            {preview.errors.length > 0 && (
              <div className="bg-[#FDF4F4] border border-[#F2CACA] rounded-lg p-3.5 text-[12px] text-[#9B2C2C] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Ocorrências detectadas na validação
                </p>
                {preview.errors.slice(0, 6).map((err, i) => (
                  <p key={i}>{err}</p>
                ))}
                {preview.errors.length > 6 && (
                  <p>... e mais {preview.errors.length - 6} ocorrência(s).</p>
                )}
              </div>
            )}
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 bg-[#EAF5F0] border border-[#C5E2D6] rounded-lg px-4 py-3 text-[12.5px] text-[#145348]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Recent Imports History */}
      {importBatches.length > 0 && (
        <div className="bg-white border border-[#E5E2D9] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EFECE4]">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#7D8077]">
              CARGAS RECENTES
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFECE4] text-[10.5px] text-[#7D8077]">
                  <th className="py-2.5 px-5">ARQUIVO</th>
                  <th className="py-2.5 px-4">TIPO</th>
                  <th className="py-2.5 px-4 text-right">VÁLIDAS</th>
                  <th className="py-2.5 px-4 text-right">ANO</th>
                  <th className="py-2.5 px-5 text-right">RESPONSÁVEL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F0EA]">
                {importBatches.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 px-5 font-medium text-[#1C1D1B]">{b.fileName}</td>
                    <td className="py-2.5 px-4 text-[#5B5D56] uppercase text-[11px]">
                      {b.importType}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-[#145348] font-medium">
                      {b.rowsValid} / {b.rowsRead}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-[#5B5D56]">{b.year}</td>
                    <td className="py-2.5 px-5 text-right text-[#6B6E67]">{b.authorName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer note */}
      <p className="text-[11.5px] text-[#7D8077]">
        A importação não altera o status da fonte. Depois de conferir os números, marque a fonte
        como validada em Fontes de Dados para que ela deixe de aparecer como pendente de integração.
      </p>
    </div>
  );
};
