import {
  CandidateCompany,
  CboItem,
  CnaeItem,
  Comite2027Record,
  Comite2027Version,
  DataSourceRecord,
  EconomicRecord,
  EmploymentRecord,
  SenaiCourse,
  UfInfo,
} from '../types';

export const UFS: UfInfo[] = [
  // Norte
  { sigla: 'AC', nome: 'Acre', ibgeCode: '12', regiao: 'Norte' },
  { sigla: 'AM', nome: 'Amazonas', ibgeCode: '13', regiao: 'Norte' },
  { sigla: 'AP', nome: 'Amapá', ibgeCode: '16', regiao: 'Norte' },
  { sigla: 'PA', nome: 'Pará', ibgeCode: '15', regiao: 'Norte' },
  { sigla: 'RO', nome: 'Rondônia', ibgeCode: '11', regiao: 'Norte' },
  { sigla: 'RR', nome: 'Roraima', ibgeCode: '14', regiao: 'Norte' },
  { sigla: 'TO', nome: 'Tocantins', ibgeCode: '17', regiao: 'Norte' },
  // Nordeste
  { sigla: 'AL', nome: 'Alagoas', ibgeCode: '27', regiao: 'Nordeste' },
  { sigla: 'BA', nome: 'Bahia', ibgeCode: '29', regiao: 'Nordeste' },
  { sigla: 'CE', nome: 'Ceará', ibgeCode: '23', regiao: 'Nordeste' },
  { sigla: 'MA', nome: 'Maranhão', ibgeCode: '21', regiao: 'Nordeste' },
  { sigla: 'PB', nome: 'Paraíba', ibgeCode: '25', regiao: 'Nordeste' },
  { sigla: 'PE', nome: 'Pernambuco', ibgeCode: '26', regiao: 'Nordeste' },
  { sigla: 'PI', nome: 'Piauí', ibgeCode: '22', regiao: 'Nordeste' },
  { sigla: 'RN', nome: 'Rio Grande do Norte', ibgeCode: '24', regiao: 'Nordeste' },
  { sigla: 'SE', nome: 'Sergipe', ibgeCode: '28', regiao: 'Nordeste' },
  // Centro-Oeste
  { sigla: 'DF', nome: 'Distrito Federal', ibgeCode: '53', regiao: 'Centro-Oeste' },
  { sigla: 'GO', nome: 'Goiás', ibgeCode: '52', regiao: 'Centro-Oeste' },
  { sigla: 'MS', nome: 'Mato Grosso do Sul', ibgeCode: '50', regiao: 'Centro-Oeste' },
  { sigla: 'MT', nome: 'Mato Grosso', ibgeCode: '51', regiao: 'Centro-Oeste' },
  // Sudeste
  { sigla: 'ES', nome: 'Espírito Santo', ibgeCode: '32', regiao: 'Sudeste' },
  { sigla: 'MG', nome: 'Minas Gerais', ibgeCode: '31', regiao: 'Sudeste' },
  { sigla: 'RJ', nome: 'Rio de Janeiro', ibgeCode: '33', regiao: 'Sudeste' },
  { sigla: 'SP', nome: 'São Paulo', ibgeCode: '35', regiao: 'Sudeste' },
  // Sul
  { sigla: 'PR', nome: 'Paraná', ibgeCode: '41', regiao: 'Sul' },
  { sigla: 'RS', nome: 'Rio Grande do Sul', ibgeCode: '43', regiao: 'Sul' },
  { sigla: 'SC', nome: 'Santa Catarina', ibgeCode: '42', regiao: 'Sul' },
];

export const UF_BY_SIGLA = Object.fromEntries(UFS.map((u) => [u.sigla, u])) as Record<string, UfInfo>;
export const UF_BY_IBGE = Object.fromEntries(UFS.map((u) => [u.ibgeCode, u])) as Record<string, UfInfo>;

export const REGIOES: UfInfo['regiao'][] = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];

export const COMITES_SETORIAIS = [
  { numero: 1, nome: 'Tecnologia da Informação e Telecomunicações' },
  { numero: 2, nome: 'Alimentos e Bebidas' },
  { numero: 3, nome: 'Energia, Petróleo e Transição Energética' },
  { numero: 4, nome: 'Metalmecânica, Automação e Refrigeração' },
  { numero: 5, nome: 'Construção Civil e Infraestrutura' },
  { numero: 6, nome: 'Segurança do Trabalho, Saúde e Meio Ambiente' },
];

export const CBO_CATALOG: CboItem[] = [
  {
    codigo: '2124-05',
    titulo: 'Analista de desenvolvimento de sistemas',
    grandeGrupoCodigo: '2',
    grandeGrupoNome: 'Profissionais das ciências e das artes',
    familia: '2124 · Analistas de tecnologia da informação',
  },
  {
    codigo: '2124-10',
    titulo: 'Administrador de redes',
    grandeGrupoCodigo: '2',
    grandeGrupoNome: 'Profissionais das ciências e das artes',
    familia: '2124 · Analistas de tecnologia da informação',
  },
  {
    codigo: '2143-05',
    titulo: 'Engenheiro eletricista',
    grandeGrupoCodigo: '2',
    grandeGrupoNome: 'Profissionais das ciências e das artes',
    familia: '2143 · Engenheiros eletricistas, eletrônicos e afins',
  },
  {
    codigo: '2149-15',
    titulo: 'Engenheiro de segurança do trabalho',
    grandeGrupoCodigo: '2',
    grandeGrupoNome: 'Profissionais das ciências e das artes',
    familia: '2149 · Engenheiros de produção, qualidade e segurança',
  },
  {
    codigo: '3171-10',
    titulo: 'Programador de sistemas de informação',
    grandeGrupoCodigo: '3',
    grandeGrupoNome: 'Técnicos de nível médio',
    familia: '3171 · Técnicos de desenvolvimento de sistemas e aplicações',
  },
  {
    codigo: '3131-30',
    titulo: 'Técnico de manutenção elétrica',
    grandeGrupoCodigo: '3',
    grandeGrupoNome: 'Técnicos de nível médio',
    familia: '3131 · Técnicos em eletricidade e eletrotécnica',
  },
  {
    codigo: '3141-10',
    titulo: 'Técnico mecânico',
    grandeGrupoCodigo: '3',
    grandeGrupoNome: 'Técnicos de nível médio',
    familia: '3141 · Técnicos mecânicos na fabricação e montagem',
  },
  {
    codigo: '3516-05',
    titulo: 'Técnico em segurança do trabalho',
    grandeGrupoCodigo: '3',
    grandeGrupoNome: 'Técnicos de nível médio',
    familia: '3516 · Técnicos em segurança no trabalho',
  },
  {
    codigo: '7243-15',
    titulo: 'Soldador',
    grandeGrupoCodigo: '7',
    grandeGrupoNome: 'Trabalhadores da produção de bens e serviços industriais (metalurgia e obras)',
    familia: '7243 · Trabalhadores de soldagem e corte de ligas metálicas',
  },
  {
    codigo: '8485-10',
    titulo: 'Magarefe',
    grandeGrupoCodigo: '8',
    grandeGrupoNome: 'Trabalhadores da produção de bens e serviços industriais',
    familia: '8485 · Magarefes e afins',
  },
  {
    codigo: '8414-08',
    titulo: 'Cozinhador industrial de alimentos',
    grandeGrupoCodigo: '8',
    grandeGrupoNome: 'Trabalhadores da produção de bens e serviços industriais',
    familia: '8414 · Trabalhadores na fabricação e conservação de alimentos',
  },
  {
    codigo: '8611-20',
    titulo: 'Operador de central termelétrica e geração',
    grandeGrupoCodigo: '8',
    grandeGrupoNome: 'Trabalhadores da produção de bens e serviços industriais',
    familia: '8611 · Operadores de instalações de geração de energia',
  },
];

export const CNAE_CATALOG: CnaeItem[] = [
  {
    codigo: '1011-2/01',
    codigoNumerico: '1011201',
    descricao: 'Frigorífico - abate de bovinos',
    secaoCodigo: 'C',
    secaoNome: 'Indústrias de transformação',
  },
  {
    codigo: '1099-6/99',
    codigoNumerico: '1099699',
    descricao: 'Fabricação de outros produtos alimentícios não especificados',
    secaoCodigo: 'C',
    secaoNome: 'Indústrias de transformação',
  },
  {
    codigo: '2823-2/00',
    codigoNumerico: '2823200',
    descricao: 'Fabricação de máquinas e aparelhos de refrigeração e ventilação para uso industrial e comercial, peças e acessórios',
    secaoCodigo: 'C',
    secaoNome: 'Indústrias de transformação',
  },
  {
    codigo: '2910-7/01',
    codigoNumerico: '2910701',
    descricao: 'Fabricação de automóveis, camionetas e utilitários',
    secaoCodigo: 'C',
    secaoNome: 'Indústrias de transformação',
  },
  {
    codigo: '3511-5/01',
    codigoNumerico: '3511501',
    descricao: 'Geração de energia elétrica',
    secaoCodigo: 'D',
    secaoNome: 'Eletricidade e gás',
  },
  {
    codigo: '4120-4/00',
    codigoNumerico: '4120400',
    descricao: 'Construção de edifícios',
    secaoCodigo: 'F',
    secaoNome: 'Construção',
  },
  {
    codigo: '6201-5/01',
    codigoNumerico: '6201501',
    descricao: 'Desenvolvimento de programas de computador sob encomenda',
    secaoCodigo: 'J',
    secaoNome: 'Informação e comunicação',
  },
  {
    codigo: '6204-0/00',
    codigoNumerico: '6204000',
    descricao: 'Consultoria em tecnologia da informação',
    secaoCodigo: 'J',
    secaoNome: 'Informação e comunicação',
  },
  {
    codigo: '7119-7/04',
    codigoNumerico: '7119704',
    descricao: 'Serviços de perícia técnica relacionados à segurança do trabalho',
    secaoCodigo: 'M',
    secaoNome: 'Atividades profissionais, científicas e técnicas',
  },
];

// Exact 2025 RAIS state totals calibrated to Screenshots 1 & 2 (national sum = 59.871.633)
const UF_TOTALS_2025: Record<string, { total: number; municipio: string; municipioCodigo: string }> = {
  AC: { total: 192310, municipio: 'Rio Branco', municipioCodigo: '1200401' },
  AM: { total: 887820, municipio: 'Manaus', municipioCodigo: '1302603' },
  AP: { total: 184415, municipio: 'Macapá', municipioCodigo: '1600303' },
  PA: { total: 1602450, municipio: 'Belém', municipioCodigo: '1501402' },
  RO: { total: 432710, municipio: 'Porto Velho', municipioCodigo: '1100205' },
  RR: { total: 158620, municipio: 'Boa Vista', municipioCodigo: '1400100' },
  TO: { total: 437640, municipio: 'Palmas', municipioCodigo: '1721000' },
  AL: { total: 710420, municipio: 'Maceió', municipioCodigo: '2704302' },
  BA: { total: 3005986, municipio: 'Salvador', municipioCodigo: '2927408' },
  CE: { total: 2012410, municipio: 'Fortaleza', municipioCodigo: '2304400' },
  MA: { total: 1104820, municipio: 'São Luís', municipioCodigo: '2111300' },
  PB: { total: 906615, municipio: 'João Pessoa', municipioCodigo: '2507507' },
  PE: { total: 2114560, municipio: 'Recife', municipioCodigo: '2611606' },
  PI: { total: 637510, municipio: 'Teresina', municipioCodigo: '2211001' },
  RN: { total: 740715, municipio: 'Natal', municipioCodigo: '2408102' },
  SE: { total: 505025, municipio: 'Aracaju', municipioCodigo: '2800308' },
  DF: { total: 1808240, municipio: 'Brasília', municipioCodigo: '5300108' },
  GO: { total: 2011890, municipio: 'Goiânia', municipioCodigo: '5208707' },
  MS: { total: 851210, municipio: 'Campo Grande', municipioCodigo: '5002704' },
  MT: { total: 1304950, municipio: 'Cuiabá', municipioCodigo: '5103403' },
  ES: { total: 1105640, municipio: 'Vitória', municipioCodigo: '3205309' },
  MG: { total: 6278017, municipio: 'Belo Horizonte', municipioCodigo: '3106200' },
  RJ: { total: 4826937, municipio: 'Rio de Janeiro', municipioCodigo: '3304557' },
  SP: { total: 16124422, municipio: 'São Paulo', municipioCodigo: '3550308' },
  PR: { total: 3806237, municipio: 'Curitiba', municipioCodigo: '4106902' },
  RS: { total: 3326988, municipio: 'Porto Alegre', municipioCodigo: '4314902' },
  SC: { total: 2793086, municipio: 'Joinville', municipioCodigo: '4209102' },
};

// Secondary industrial municipalities for rich filtering
const SECONDARY_HUBS: Record<string, { nome: string; codigo: string; share: number }> = {
  SP: { nome: 'Campinas', codigo: '3509502', share: 0.24 },
  MG: { nome: 'Contagem', codigo: '3118601', share: 0.22 },
  RJ: { nome: 'Duque de Caxias', codigo: '3301702', share: 0.20 },
  PR: { nome: 'Londrina', codigo: '4113700', share: 0.23 },
  RS: { nome: 'Caxias do Sul', codigo: '4305108', share: 0.25 },
  SC: { nome: 'Blumenau', codigo: '4202404', share: 0.28 },
  BA: { nome: 'Camaçari', codigo: '2905705', share: 0.24 },
  PE: { nome: 'Suape / Ipojuca', codigo: '2607208', share: 0.20 },
  CE: { nome: 'Maracanaú', codigo: '2307650', share: 0.21 },
  GO: { nome: 'Anápolis', codigo: '5201108', share: 0.22 },
  AM: { nome: 'Polo Industrial de Manaus', codigo: '1302603', share: 0.18 },
};

const SECTOR_MIX: {
  cnae: CnaeItem;
  cbo: CboItem;
  weight: number;
  admRate: number;
  deslRate: number;
}[] = [
  { cnae: CNAE_CATALOG[6], cbo: CBO_CATALOG[0], weight: 0.145, admRate: 0.36, deslRate: 0.31 },
  { cnae: CNAE_CATALOG[6], cbo: CBO_CATALOG[4], weight: 0.115, admRate: 0.39, deslRate: 0.34 },
  { cnae: CNAE_CATALOG[7], cbo: CBO_CATALOG[1], weight: 0.085, admRate: 0.31, deslRate: 0.28 },
  { cnae: CNAE_CATALOG[0], cbo: CBO_CATALOG[9], weight: 0.095, admRate: 0.44, deslRate: 0.41 },
  { cnae: CNAE_CATALOG[1], cbo: CBO_CATALOG[10], weight: 0.080, admRate: 0.41, deslRate: 0.38 },
  { cnae: CNAE_CATALOG[2], cbo: CBO_CATALOG[6], weight: 0.110, admRate: 0.34, deslRate: 0.31 },
  { cnae: CNAE_CATALOG[3], cbo: CBO_CATALOG[8], weight: 0.100, admRate: 0.32, deslRate: 0.30 },
  { cnae: CNAE_CATALOG[4], cbo: CBO_CATALOG[2], weight: 0.065, admRate: 0.26, deslRate: 0.22 },
  { cnae: CNAE_CATALOG[4], cbo: CBO_CATALOG[11], weight: 0.055, admRate: 0.24, deslRate: 0.21 },
  { cnae: CNAE_CATALOG[5], cbo: CBO_CATALOG[5], weight: 0.085, admRate: 0.48, deslRate: 0.45 },
  { cnae: CNAE_CATALOG[8], cbo: CBO_CATALOG[7], weight: 0.065, admRate: 0.33, deslRate: 0.30 },
];

function buildInitialEmploymentRecords(): EmploymentRecord[] {
  const records: EmploymentRecord[] = [];
  const years = [2025, 2024, 2023, 2022];
  const yearFactor: Record<number, number> = {
    2025: 1.0,
    2024: 0.962,
    2023: 0.928,
    2022: 0.895,
  };

  for (const ano of years) {
    const factor = yearFactor[ano];
    const hasCaged = ano >= 2023; // 2022 intentionally has Novo Caged unavailable to reflect Fontes de Dados ("2023, 2024 e 2025")

    for (const ufInfo of UFS) {
      const ufMeta = UF_TOTALS_2025[ufInfo.sigla];
      const targetUfTotal = Math.round(ufMeta.total * factor);
      const hub = SECONDARY_HUBS[ufInfo.sigla];
      let allocated = 0;

      SECTOR_MIX.forEach((mix, idx) => {
        const isLast = idx === SECTOR_MIX.length - 1;
        // Deterministic regional flavor
        const regionalTilt =
          ufInfo.regiao === 'Sudeste' && mix.cnae.secaoCodigo === 'J'
            ? 1.15
            : ufInfo.regiao === 'Centro-Oeste' && mix.cnae.codigo === '1011-2/01'
            ? 1.25
            : ufInfo.regiao === 'Sul' && mix.cnae.codigo === '2823-2/00'
            ? 1.18
            : 1.0;

        const slice = isLast
          ? Math.max(10, targetUfTotal - allocated)
          : Math.round(targetUfTotal * mix.weight * (idx < SECTOR_MIX.length - 2 ? regionalTilt : 1));
        allocated += slice;

        const useSecondary = Boolean(hub && idx % 3 === 1);
        const municipio = useSecondary && hub ? hub.nome : ufMeta.municipio;
        const municipioCodigo = useSecondary && hub ? hub.codigo : ufMeta.municipioCodigo;

        const admissoes = hasCaged ? Math.round(slice * mix.admRate) : null;
        const desligamentos = hasCaged ? Math.round(slice * mix.deslRate) : null;

        records.push({
          id: `${ano}-${ufInfo.sigla}-${idx}`,
          ano,
          uf: ufInfo.sigla,
          regiao: ufInfo.regiao,
          municipio,
          municipioCodigo,
          cnaeCodigo: mix.cnae.codigo,
          cnaeDescricao: mix.cnae.descricao,
          cboCodigo: mix.cbo.codigo,
          cboDescricao: mix.cbo.titulo,
          vinculosAtivos: slice,
          admissoes,
          desligamentos,
          fonte: hasCaged ? 'RAIS+NOVO_CAGED' : 'RAIS',
        });
      });
    }
  }

  return records;
}

export const INITIAL_EMPLOYMENT_RECORDS: EmploymentRecord[] = buildInitialEmploymentRecords();

export const INITIAL_COMITES_2027_RECORDS: Comite2027Record[] = [
  // Comitê 1: TI e Telecom
  { comiteNumero: 1, comiteNome: 'Tecnologia da Informação e Telecomunicações', competencia: '2026-10', uf: 'SP', municipioCodigoPdet: '355030', cnaeSubclasse: '6201501', cbo: '212405', admissoes: 48210, desligamentos: 41950, saldo: 6260 },
  { comiteNumero: 1, comiteNome: 'Tecnologia da Informação e Telecomunicações', competencia: '2026-10', uf: 'MG', municipioCodigoPdet: '310620', cnaeSubclasse: '6201501', cbo: '317110', admissoes: 16480, desligamentos: 14120, saldo: 2360 },
  { comiteNumero: 1, comiteNome: 'Tecnologia da Informação e Telecomunicações', competencia: '2026-10', uf: 'SC', municipioCodigoPdet: '420540', cnaeSubclasse: '6204000', cbo: '212410', admissoes: 11840, desligamentos: 9910, saldo: 1930 },
  { comiteNumero: 1, comiteNome: 'Tecnologia da Informação e Telecomunicações', competencia: '2026-10', uf: 'RJ', municipioCodigoPdet: '330455', cnaeSubclasse: '6201501', cbo: '212405', admissoes: 14320, desligamentos: 13010, saldo: 1310 },
  { comiteNumero: 1, comiteNome: 'Tecnologia da Informação e Telecomunicações', competencia: '2026-10', uf: 'PE', municipioCodigoPdet: '261160', cnaeSubclasse: '6201501', cbo: '317110', admissoes: 9240, desligamentos: 7850, saldo: 1390 },
  // Comitê 2: Alimentos e Bebidas
  { comiteNumero: 2, comiteNome: 'Alimentos e Bebidas', competencia: '2026-10', uf: 'PR', municipioCodigoPdet: '410690', cnaeSubclasse: '1011201', cbo: '848510', admissoes: 31420, desligamentos: 28190, saldo: 3230 },
  { comiteNumero: 2, comiteNome: 'Alimentos e Bebidas', competencia: '2026-10', uf: 'SC', municipioCodigoPdet: '420420', cnaeSubclasse: '1011201', cbo: '848510', admissoes: 27950, desligamentos: 25340, saldo: 2610 },
  { comiteNumero: 2, comiteNome: 'Alimentos e Bebidas', competencia: '2026-10', uf: 'MT', municipioCodigoPdet: '510340', cnaeSubclasse: '1011201', cbo: '848510', admissoes: 22180, desligamentos: 19400, saldo: 2780 },
  { comiteNumero: 2, comiteNome: 'Alimentos e Bebidas', competencia: '2026-10', uf: 'SP', municipioCodigoPdet: '350950', cnaeSubclasse: '1099699', cbo: '841408', admissoes: 34200, desligamentos: 31800, saldo: 2400 },
  { comiteNumero: 2, comiteNome: 'Alimentos e Bebidas', competencia: '2026-10', uf: 'GO', municipioCodigoPdet: '520870', cnaeSubclasse: '1011201', cbo: '848510', admissoes: 18410, desligamentos: 16290, saldo: 2120 },
  // Comitê 3: Energia
  { comiteNumero: 3, comiteNome: 'Energia, Petróleo e Transição Energética', competencia: '2026-10', uf: 'BA', municipioCodigoPdet: '292740', cnaeSubclasse: '3511501', cbo: '214305', admissoes: 12910, desligamentos: 10140, saldo: 2770 },
  { comiteNumero: 3, comiteNome: 'Energia, Petróleo e Transição Energética', competencia: '2026-10', uf: 'RN', municipioCodigoPdet: '240810', cnaeSubclasse: '3511501', cbo: '861120', admissoes: 8740, desligamentos: 6920, saldo: 1820 },
  { comiteNumero: 3, comiteNome: 'Energia, Petróleo e Transição Energética', competencia: '2026-10', uf: 'MG', municipioCodigoPdet: '310620', cnaeSubclasse: '3511501', cbo: '214305', admissoes: 15280, desligamentos: 12950, saldo: 2330 },
  { comiteNumero: 3, comiteNome: 'Energia, Petróleo e Transição Energética', competencia: '2026-10', uf: 'RJ', municipioCodigoPdet: '330455', cnaeSubclasse: '3511501', cbo: '861120', admissoes: 14110, desligamentos: 12460, saldo: 1650 },
  // Comitê 4: Metalmecânica
  { comiteNumero: 4, comiteNome: 'Metalmecânica, Automação e Refrigeração', competencia: '2026-10', uf: 'SP', municipioCodigoPdet: '354990', cnaeSubclasse: '2823200', cbo: '314110', admissoes: 39410, desligamentos: 35120, saldo: 4290 },
  { comiteNumero: 4, comiteNome: 'Metalmecânica, Automação e Refrigeração', competencia: '2026-10', uf: 'RS', municipioCodigoPdet: '430510', cnaeSubclasse: '2823200', cbo: '724315', admissoes: 24830, desligamentos: 22190, saldo: 2640 },
  { comiteNumero: 4, comiteNome: 'Metalmecânica, Automação e Refrigeração', competencia: '2026-10', uf: 'AM', municipioCodigoPdet: '130260', cnaeSubclasse: '2823200', cbo: '314110', admissoes: 14920, desligamentos: 13210, saldo: 1710 },
  // Comitê 5: Construção
  { comiteNumero: 5, comiteNome: 'Construção Civil e Infraestrutura', competencia: '2026-10', uf: 'SP', municipioCodigoPdet: '355030', cnaeSubclasse: '4120400', cbo: '313130', admissoes: 52100, desligamentos: 48400, saldo: 3700 },
  { comiteNumero: 5, comiteNome: 'Construção Civil e Infraestrutura', competencia: '2026-10', uf: 'CE', municipioCodigoPdet: '230440', cnaeSubclasse: '4120400', cbo: '313130', admissoes: 19320, desligamentos: 17490, saldo: 1830 },
  { comiteNumero: 5, comiteNome: 'Construção Civil e Infraestrutura', competencia: '2026-10', uf: 'PA', municipioCodigoPdet: '150140', cnaeSubclasse: '4120400', cbo: '313130', admissoes: 16210, desligamentos: 14550, saldo: 1660 },
  // Comitê 6: Segurança do Trabalho
  { comiteNumero: 6, comiteNome: 'Segurança do Trabalho, Saúde e Meio Ambiente', competencia: '2026-10', uf: 'SP', municipioCodigoPdet: '355030', cnaeSubclasse: '7119704', cbo: '351605', admissoes: 13840, desligamentos: 11920, saldo: 1920 },
  { comiteNumero: 6, comiteNome: 'Segurança do Trabalho, Saúde e Meio Ambiente', competencia: '2026-10', uf: 'AL', municipioCodigoPdet: '270470', cnaeSubclasse: '7119704', cbo: '214915', admissoes: 4120, desligamentos: 3480, saldo: 640 },
  { comiteNumero: 6, comiteNome: 'Segurança do Trabalho, Saúde e Meio Ambiente', competencia: '2026-10', uf: 'DF', municipioCodigoPdet: '530010', cnaeSubclasse: '7119704', cbo: '351605', admissoes: 6890, desligamentos: 5910, saldo: 980 },
];

export const INITIAL_CANDIDATE_COMPANIES: CandidateCompany[] = [
  // Exact 8 companies visible in Screenshot 6
  {
    id: 'emp-1',
    cnpj: '24.731.954/0001-32',
    cnpjRaiz: '24731954',
    razaoSocial: '3778 SAUDE CORPORATIVA E CORRETORA DE SEGUROS LTDA',
    nomeFantasia: '3778 Saúde Corporativa',
    uf: 'SP',
    municipio: 'São Paulo',
    cnaeCodigo: '7119-7/04',
    cnaeDescricao: 'Serviços de perícia técnica relacionados à segurança do trabalho',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Médio porte',
  },
  {
    id: 'emp-2',
    cnpj: '02.281.679/0001-60',
    cnpjRaiz: '02281679',
    razaoSocial: 'ARM CONSULTORIA EM SEGURANCA LTDA',
    nomeFantasia: 'PREVINE ENGENHARIA & GESTAO DE RISCOS',
    uf: 'AL',
    municipio: 'Marechal Deodoro',
    cnaeCodigo: '7119-7/04',
    cnaeDescricao: 'Serviços de perícia técnica relacionados à segurança do trabalho',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Médio porte',
  },
  {
    id: 'emp-3',
    cnpj: '56.789.012/0001-40',
    cnpjRaiz: '56789012',
    razaoSocial: 'Alimentos Bandeirante Ltda',
    nomeFantasia: 'Bandeirante Alimentos',
    uf: 'SP',
    municipio: 'Campinas',
    cnaeCodigo: '1011-2/01',
    cnaeDescricao: 'Frigorífico - abate de bovinos',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-4',
    cnpj: '56.789.012/0002-21',
    cnpjRaiz: '56789012',
    razaoSocial: 'Alimentos Bandeirante Ltda',
    nomeFantasia: 'Bandeirante Alimentos',
    uf: 'SP',
    municipio: 'São Paulo',
    cnaeCodigo: '1011-2/01',
    cnaeDescricao: 'Frigorífico - abate de bovinos',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-5',
    cnpj: '67.890.123/0001-19',
    cnpjRaiz: '67890123',
    razaoSocial: 'Aurora Carnes e Derivados S.A.',
    nomeFantasia: 'Aurora Carnes',
    uf: 'SP',
    municipio: 'São Paulo',
    cnaeCodigo: '1011-2/01',
    cnaeDescricao: 'Frigorífico - abate de bovinos',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-6',
    cnpj: '33.284.522/0006-26',
    cnpjRaiz: '33284522',
    razaoSocial: 'BOSCH HOME COMFORT DO BRASIL LTDA',
    nomeFantasia: 'BOSCH HOME COMFORT DO BRASIL LTDA',
    uf: 'SP',
    municipio: 'São José dos Campos',
    cnaeCodigo: '2823-2/00',
    cnaeDescricao: 'Fabricação de máquinas e aparelhos de refrigeração e ventilação para uso industrial e comercial, peças e acessórios',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-7',
    cnpj: '42.872.899/0001-82',
    cnpjRaiz: '42872899',
    razaoSocial: 'CONSORCIO AGUA LIMPA DE GERACAO DE ENERGIA',
    nomeFantasia: 'Consórcio Água Limpa',
    uf: 'MG',
    municipio: 'Belo Horizonte',
    cnaeCodigo: '3511-5/01',
    cnaeDescricao: 'Geração de energia elétrica',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-8',
    cnpj: '58.220.083/0001-04',
    cnpjRaiz: '58220083',
    razaoSocial: 'CONSORCIO DE GERACAO COMPARTILHADA DE ENERGIA',
    nomeFantasia: 'Geração Compartilhada MG',
    uf: 'MG',
    municipio: 'Belo Horizonte',
    cnaeCodigo: '3511-5/01',
    cnaeDescricao: 'Geração de energia elétrica',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Médio porte',
  },
  // Additional representative establishments across Brazil
  {
    id: 'emp-9',
    cnpj: '67.890.123/0004-61',
    cnpjRaiz: '67890123',
    razaoSocial: 'Aurora Carnes e Derivados S.A.',
    nomeFantasia: 'Aurora Carnes Unidade Sul',
    uf: 'SC',
    municipio: 'Chapecó',
    cnaeCodigo: '1011-2/01',
    cnaeDescricao: 'Frigorífico - abate de bovinos',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-10',
    cnpj: '67.890.123/0008-95',
    cnpjRaiz: '67890123',
    razaoSocial: 'Aurora Carnes e Derivados S.A.',
    nomeFantasia: 'Aurora Carnes Unidade PR',
    uf: 'PR',
    municipio: 'Curitiba',
    cnaeCodigo: '1011-2/01',
    cnaeDescricao: 'Frigorífico - abate de bovinos',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-11',
    cnpj: '14.521.800/0001-12',
    cnpjRaiz: '14521800',
    razaoSocial: 'VERTICE SISTEMAS INDUSTRIAIS S.A.',
    nomeFantasia: 'Vértice Tech',
    uf: 'SC',
    municipio: 'Joinville',
    cnaeCodigo: '6201-5/01',
    cnaeDescricao: 'Desenvolvimento de programas de computador sob encomenda',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-12',
    cnpj: '14.521.800/0002-01',
    cnpjRaiz: '14521800',
    razaoSocial: 'VERTICE SISTEMAS INDUSTRIAIS S.A.',
    nomeFantasia: 'Vértice Tech SP',
    uf: 'SP',
    municipio: 'São Paulo',
    cnaeCodigo: '6201-5/01',
    cnaeDescricao: 'Desenvolvimento de programas de computador sob encomenda',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-13',
    cnpj: '29.403.711/0001-44',
    cnpjRaiz: '29403711',
    razaoSocial: 'NORDESTE SOLUCOES EM NUVEM E REDES LTDA',
    nomeFantasia: 'Nordeste Cloud',
    uf: 'PE',
    municipio: 'Recife',
    cnaeCodigo: '6204-0/00',
    cnaeDescricao: 'Consultoria em tecnologia da informação',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Médio porte',
  },
  {
    id: 'emp-14',
    cnpj: '33.284.522/0011-93',
    cnpjRaiz: '33284522',
    razaoSocial: 'BOSCH HOME COMFORT DO BRASIL LTDA',
    nomeFantasia: 'BOSCH HOME COMFORT MANAUS',
    uf: 'AM',
    municipio: 'Manaus',
    cnaeCodigo: '2823-2/00',
    cnaeDescricao: 'Fabricação de máquinas e aparelhos de refrigeração e ventilação para uso industrial e comercial, peças e acessórios',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-15',
    cnpj: '41.912.340/0001-70',
    cnpjRaiz: '41912340',
    razaoSocial: 'VENTOS DO SERIDÓ ENERGIA RENOVAVEL S.A.',
    nomeFantasia: 'Ventos do Seridó',
    uf: 'RN',
    municipio: 'Natal',
    cnaeCodigo: '3511-5/01',
    cnaeDescricao: 'Geração de energia elétrica',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-16',
    cnpj: '41.912.340/0003-32',
    cnpjRaiz: '41912340',
    razaoSocial: 'VENTOS DO SERIDÓ ENERGIA RENOVAVEL S.A.',
    nomeFantasia: 'Parque Eólico Bahia',
    uf: 'BA',
    municipio: 'Salvador',
    cnaeCodigo: '3511-5/01',
    cnaeDescricao: 'Geração de energia elétrica',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-17',
    cnpj: '78.204.510/0001-88',
    cnpjRaiz: '78204510',
    razaoSocial: 'SERRA GAUCHA AUTOMACAO E MONTAGENS LTDA',
    nomeFantasia: 'Serra Automação',
    uf: 'RS',
    municipio: 'Caxias do Sul',
    cnaeCodigo: '2910-7/01',
    cnaeDescricao: 'Fabricação de automóveis, camionetas e utilitários',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-18',
    cnpj: '19.832.405/0001-59',
    cnpjRaiz: '19832405',
    razaoSocial: 'CONSTRUTORA PLANALTO INFRAESTRUTURA S.A.',
    nomeFantasia: 'Planalto Infra',
    uf: 'DF',
    municipio: 'Brasília',
    cnaeCodigo: '4120-4/00',
    cnaeDescricao: 'Construção de edifícios',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-19',
    cnpj: '19.832.405/0002-30',
    cnpjRaiz: '19832405',
    razaoSocial: 'CONSTRUTORA PLANALTO INFRAESTRUTURA S.A.',
    nomeFantasia: 'Planalto Infra GO',
    uf: 'GO',
    municipio: 'Goiânia',
    cnaeCodigo: '4120-4/00',
    cnaeDescricao: 'Construção de edifícios',
    tipo: 'Filial',
    situacao: 'Ativa',
    porte: 'Grande porte',
  },
  {
    id: 'emp-20',
    cnpj: '30.514.892/0001-03',
    cnpjRaiz: '30514892',
    razaoSocial: 'AMAZONIA ALIMENTOS PROCESSADOS S.A.',
    nomeFantasia: 'Amazônia Alimentos',
    uf: 'PA',
    municipio: 'Belém',
    cnaeCodigo: '1099-6/99',
    cnaeDescricao: 'Fabricação de outros produtos alimentícios não especificados',
    tipo: 'Matriz',
    situacao: 'Ativa',
    porte: 'Médio porte',
  },
];

export const INITIAL_SENAI_COURSES: SenaiCourse[] = [
  {
    id: 'curso-alimentos',
    name: 'Técnico em Alimentos',
    area: 'ALIMENTOS E BEBIDAS',
    eixo: 'Produção Alimentícia',
    workloadHours: 1200,
    occupations: [
      {
        cboCodigo: '8485-10',
        cboTitulo: 'Magarefe',
        justificativa: 'Aguardando parecer do comitê setorial de alimentos sobre aderência ao itinerário de produção.',
        status: 'Pendente',
      },
    ],
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'curso-dev-sistemas',
    name: 'Técnico em Desenvolvimento de Sistemas',
    area: 'TECNOLOGIA DA INFORMAÇÃO',
    eixo: 'Informação e Comunicação',
    workloadHours: 1200,
    occupations: [
      {
        cboCodigo: '3171-10',
        cboTitulo: 'Programador de sistemas de informação',
        justificativa: 'Correspondência direta às competências de codificação, testes e manutenção do perfil profissional.',
        status: 'Validado',
        validatedBy: 'Coordenação Nacional SENAI',
      },
      {
        cboCodigo: '2124-05',
        cboTitulo: 'Analista de desenvolvimento de sistemas',
        justificativa: 'Atuação conjunta em levantamento de requisitos e arquitetura de aplicações corporativas.',
        status: 'Validado',
        validatedBy: 'Coordenação Nacional SENAI',
      },
    ],
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'curso-redes',
    name: 'Técnico em Redes de Computadores',
    area: 'TECNOLOGIA DA INFORMAÇÃO',
    eixo: 'Informação e Comunicação',
    workloadHours: 1200,
    occupations: [
      {
        cboCodigo: '2124-10',
        cboTitulo: 'Administrador de redes',
        justificativa: 'Em validação técnica para confirmação de nível de escolaridade predominante nos vínculos.',
        status: 'Pendente',
      },
    ],
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'curso-eletrotecnica',
    name: 'Técnico em Eletrotécnica',
    area: 'ENERGIA E AUTOMACAO',
    eixo: 'Controle e Processos Industriais',
    workloadHours: 1200,
    occupations: [
      {
        cboCodigo: '3131-30',
        cboTitulo: 'Técnico de manutenção elétrica',
        justificativa: 'Correspondência validada para instalações industriais, manutenção preventiva e sistemas de potência.',
        status: 'Validado',
        validatedBy: 'Coordenação Nacional SENAI',
      },
    ],
    visibility: 'workspace',
    updatedBy: 'system',
  },
];

export const INITIAL_DATA_SOURCES: DataSourceRecord[] = [
  {
    id: 'RAIS',
    code: 'RAIS',
    name: 'Relação Anual de Informações Sociais',
    provider: 'MTE/PDET',
    status: 'Em implantação',
    periods: '2022, 2023, 2024 e 2025',
    lastUpdatedLabel: 'Atualizada em 09/12/2026',
    coverage: '27 UFs · vínculos ativos em 31/12 por município, CNAE e CBO',
    notes: 'Base consolidada para consulta nacional. Aguardando conferência final da equipe técnica para validação.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'NOVO_CAGED',
    code: 'NOVO_CAGED',
    name: 'Novo Caged — Cadastro Geral de Empregados e Desempregados',
    provider: 'MTE/PDET',
    status: 'Em implantação',
    periods: '2023, 2024, 2025 e 2026',
    lastUpdatedLabel: 'Atualizada em 09/12/2026',
    coverage: 'Movimentação mensal de admissões, desligamentos e saldo por UF/CNAE/CBO',
    notes: 'Série 2026 (jan–out) dedicada à aba Comitês 2027. Ano 2022 não carregado nesta base.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'CBO',
    code: 'CBO',
    name: 'Classificação Brasileira de Ocupações',
    provider: 'MTE',
    status: 'Em implantação',
    periods: 'Vigente',
    lastUpdatedLabel: 'Sem atualização',
    coverage: 'Grandes grupos, subgrupos, famílias e ocupações de 6 dígitos',
    notes: 'Tabela de referência utilizada no cruzamento de cursos SENAI e indicadores de emprego.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'CNAE',
    code: 'CNAE',
    name: 'Classificação Nacional de Atividades Econômicas',
    provider: 'IBGE/CONCLA',
    status: 'Em implantação',
    periods: '2.3',
    lastUpdatedLabel: 'Sem atualização',
    coverage: 'Seções, divisões, grupos, classes e subclasses oficiais',
    notes: 'Estrutura oficial CONCLA 2.3 aplicada à análise setorial e às empresas candidatas.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'CNPJ',
    code: 'CNPJ',
    name: 'Dados abertos do CNPJ',
    provider: 'Receita Federal',
    status: 'Não conectada',
    periods: '2026',
    lastUpdatedLabel: 'Atualizada em 10/12/2026',
    coverage: 'Amostra de estabelecimentos ativos (matriz e filial) por UF e CNAE principal',
    notes: 'Amostra de referência carregada para apoio aos comitês; integração automatizada pendente.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'MUNICIPIO',
    code: 'MUNICIPIO',
    name: 'Códigos de municípios',
    provider: 'IBGE',
    status: 'Em implantação',
    periods: 'Vigente',
    lastUpdatedLabel: 'Sem atualização',
    coverage: '5.570 municípios brasileiros com de-para IBGE (7 dígitos) e PDET (6 dígitos)',
    notes: 'Utilizada para harmonização territorial entre RAIS, Novo Caged e PIB dos Municípios.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'PIB_MUN',
    code: 'PIB_MUN',
    name: 'PIB dos Municípios',
    provider: 'IBGE',
    status: 'Em implantação',
    periods: '2021, 2022 e 2023',
    lastUpdatedLabel: 'Atualizada em 09/12/2026',
    coverage: 'PIB a preços correntes (R$ mil) e valor adicionado bruto por grande setor',
    notes: 'Conferir agregação municipal para evitar dupla contagem do PIB total por atividade.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'CONTAS_REGIONAIS',
    code: 'CONTAS_REGIONAIS',
    name: 'Contas Regionais do Brasil',
    provider: 'IBGE',
    status: 'Em implantação',
    periods: '2021, 2022 e 2023',
    lastUpdatedLabel: 'Sem atualização',
    coverage: 'Brasil e 27 Unidades da Federação · valor adicionado bruto por atividade',
    notes: 'Referência oficial para o contexto econômico estadual na aba Contexto Econômico.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
  {
    id: 'DATAVIVA',
    code: 'DATAVIVA',
    name: 'DataViva',
    provider: 'Referência complementar',
    status: 'Em implantação',
    periods: 'Conforme publicação',
    lastUpdatedLabel: 'Sem atualização',
    coverage: 'Referência analítica complementar de complexidade econômica e cadeias produtivas',
    notes: 'Consulta auxiliar para validação de vocações regionais nos comitês setoriais.',
    visibility: 'workspace',
    updatedBy: 'system',
  },
];

export const INITIAL_COMITES_2027_VERSIONS: Comite2027Version[] = [
  {
    id: 'v-2026-12-10',
    label: 'Novo Caged · jan a out/2026 · carga de 2026-12-10',
    status: 'Ativa',
    lineCount: 99337,
    competencias: 'jan a out/2026',
    importedAtLabel: '10/12/2026',
    summaryRows: INITIAL_COMITES_2027_RECORDS,
    visibility: 'workspace',
    authorId: 'system',
  },
];

// Grounded IBGE Contas Regionais / PIB (values in R$ mil, current prices)
const UF_PIB_2023_MIL: Record<string, number> = {
  SP: 3444814000,
  RJ: 1172871000,
  MG: 971978000,
  PR: 670922000,
  RS: 640258000,
  SC: 503214000,
  BA: 431015000,
  DF: 365669000,
  GO: 336746000,
  MT: 274118000,
  PE: 263912000,
  PA: 254510000,
  CE: 232239000,
  ES: 210045000,
  MS: 184420000,
  AM: 158145000,
  MA: 149210000,
  RN: 102480000,
  PB: 96950000,
  AL: 89412000,
  PI: 79840000,
  RO: 72650000,
  TO: 64280000,
  SE: 60740000,
  AP: 26380000,
  AC: 25920000,
  RR: 24410000,
};

const ECONOMIC_ACTIVITIES = [
  { name: 'Indústrias de transformação', share: 0.148 },
  { name: 'Serviços (exceto administração pública)', share: 0.442 },
  { name: 'Administração, defesa, educação e saúde públicas', share: 0.165 },
  { name: 'Agropecuária', share: 0.078 },
  { name: 'Construção', share: 0.052 },
  { name: 'Eletricidade, gás, água e saneamento', share: 0.036 },
  { name: 'Informação e comunicação', share: 0.041 },
  { name: 'Indústrias extrativas', share: 0.038 },
];

function buildInitialEconomicRecords(): EconomicRecord[] {
  const rows: EconomicRecord[] = [];
  const years = [
    { ano: 2023, mult: 1.0 },
    { ano: 2022, mult: 0.916 },
    { ano: 2021, mult: 0.824 },
  ];

  for (const { ano, mult } of years) {
    for (const uf of UFS) {
      const pibTotal = Math.round((UF_PIB_2023_MIL[uf.sigla] || 50000000) * mult);
      const vaBase = Math.round(pibTotal * 0.86); // Impostos líquidos ~14%

      ECONOMIC_ACTIVITIES.forEach((act, idx) => {
        const tilt =
          uf.sigla === 'SP' && act.name.includes('Indústrias de transformação')
            ? 1.22
            : uf.sigla === 'MT' && act.name === 'Agropecuária'
            ? 2.4
            : uf.sigla === 'RJ' && act.name === 'Indústrias extrativas'
            ? 2.6
            : 1.0;

        rows.push({
          id: `eco-${ano}-${uf.sigla}-${idx}`,
          ano,
          territorio: uf.sigla,
          territorioNome: `${uf.nome} (${uf.sigla})`,
          atividadeEconomica: act.name,
          valorAdicionadoMil: Math.round(vaBase * act.share * tilt),
          pibTotalMil: pibTotal,
          fonte: idx % 2 === 0 ? 'CONTAS_REGIONAIS' : 'PIB_MUN',
        });
      });
    }
  }

  return rows;
}

export const INITIAL_ECONOMIC_RECORDS: EconomicRecord[] = buildInitialEconomicRecords();
