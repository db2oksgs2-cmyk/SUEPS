export type NavSectionId =
  | 'emprego'
  | 'empresas'
  | 'listas'
  | 'contexto'
  | 'ocupacoes'
  | 'atividades'
  | 'cursos'
  | 'fontes'
  | 'importar'
  | 'comites2027';

export type UserRole = 'admin' | 'analista';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  createdAt: unknown;
  updatedAt: unknown;
}

export type RegiaoNome = 'Norte' | 'Nordeste' | 'Centro-Oeste' | 'Sudeste' | 'Sul';

export interface UfInfo {
  sigla: string;
  nome: string;
  ibgeCode: string;
  regiao: RegiaoNome;
}

export interface CboItem {
  codigo: string;
  titulo: string;
  grandeGrupoCodigo: string;
  grandeGrupoNome: string;
  familia: string;
}

export interface CnaeItem {
  codigo: string;
  codigoNumerico: string;
  descricao: string;
  secaoCodigo: string;
  secaoNome: string;
}

export interface EmploymentRecord {
  id: string;
  ano: number;
  uf: string;
  regiao: RegiaoNome;
  municipio: string;
  municipioCodigo: string;
  cnaeCodigo: string;
  cnaeDescricao: string;
  cboCodigo: string;
  cboDescricao: string;
  vinculosAtivos: number | null;
  admissoes: number | null;
  desligamentos: number | null;
  fonte: 'RAIS' | 'NOVO_CAGED' | 'RAIS+NOVO_CAGED';
  periodoIncompleto?: boolean;
}

export interface Comite2027Record {
  comiteNumero: number;
  comiteNome: string;
  competencia: string; // AAAA-MM
  uf: string;
  municipioCodigoPdet: string;
  cnaeSubclasse: string;
  cbo: string;
  admissoes: number;
  desligamentos: number;
  saldo: number;
}

export interface CandidateCompany {
  id: string;
  cnpj: string;
  cnpjRaiz: string;
  razaoSocial: string;
  nomeFantasia: string;
  uf: string;
  municipio: string;
  cnaeCodigo: string;
  cnaeDescricao: string;
  tipo: 'Matriz' | 'Filial';
  situacao: 'Ativa';
  porte: string;
}

export interface ListCompanySnapshot {
  cnpj: string;
  razaoSocial: string;
  uf: string;
  municipio: string;
  cnaeCodigo: string;
  tipo: 'Matriz' | 'Filial';
}

export type CommitteeListStatus = 'Em levantamento' | 'Em análise' | 'Validada' | 'Arquivada';

export interface CommitteeList {
  id: string;
  name: string;
  committee: string;
  responsible: string;
  status: CommitteeListStatus;
  notes: string;
  companies: ListCompanySnapshot[];
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EvidenceType =
  | 'Participação em comitê anterior'
  | 'Vaga publicada para ocupação'
  | 'Parceria SENAI regional'
  | 'Porte industrial relevante'
  | 'Outro registro técnico';

export interface CompanyEvidence {
  id: string;
  cnpj: string;
  companyName: string;
  type: EvidenceType;
  description: string;
  sourceRef: string;
  authorId: string;
  authorName: string;
  createdAt?: unknown;
}

export interface CourseOccupationMapping {
  cboCodigo: string;
  cboTitulo: string;
  justificativa: string;
  status: 'Validado' | 'Pendente';
  validatedBy?: string;
}

export interface SenaiCourse {
  id: string;
  name: string;
  area: string;
  eixo: string;
  workloadHours: number;
  occupations: CourseOccupationMapping[];
  visibility: 'workspace';
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type DataSourceStatus = 'Validada' | 'Em implantação' | 'Não conectada' | 'Com falha';

export interface DataSourceRecord {
  id: string;
  code: string;
  name: string;
  provider: string;
  status: DataSourceStatus;
  periods: string;
  lastUpdatedLabel: string;
  coverage: string;
  notes: string;
  visibility: 'workspace';
  updatedBy: string;
  updatedAt?: unknown;
}

export interface EconomicRecord {
  id: string;
  ano: number;
  territorio: string; // 'Brasil' or UF sigla
  territorioNome: string;
  atividadeEconomica: string;
  valorAdicionadoMil: number;
  pibTotalMil: number;
  fonte: 'PIB_MUN' | 'CONTAS_REGIONAIS';
}

export type ImportType = 'emprego' | 'cnpj' | 'pib';

export interface ImportBatch {
  id: string;
  importType: ImportType;
  fileName: string;
  sourceCode: string;
  year: number;
  replaceExisting: boolean;
  rowsRead: number;
  rowsValid: number;
  rowsRejected: number;
  records: Record<string, unknown>[];
  visibility: 'workspace';
  authorId: string;
  authorName: string;
  createdAt?: unknown;
}

export interface Comite2027Version {
  id: string;
  label: string;
  status: 'Ativa' | 'Substituída';
  lineCount: number;
  competencias: string;
  importedAtLabel: string;
  summaryRows: Comite2027Record[];
  visibility: 'workspace';
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
