/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import {
  INITIAL_CANDIDATE_COMPANIES,
  INITIAL_COMITES_2027_VERSIONS,
  INITIAL_DATA_SOURCES,
  INITIAL_ECONOMIC_RECORDS,
  INITIAL_EMPLOYMENT_RECORDS,
  INITIAL_SENAI_COURSES,
} from './data/referenceData';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import { AtividadesPage } from './pages/AtividadesPage';
import { Comites2027Page } from './pages/Comites2027Page';
import { ContextoEconomicoPage } from './pages/ContextoEconomicoPage';
import { CursosSenaiPage } from './pages/CursosSenaiPage';
import { EmpregoPage } from './pages/EmpregoPage';
import { EmpresasCandidatasPage } from './pages/EmpresasCandidatasPage';
import { FontesDadosPage } from './pages/FontesDadosPage';
import { ImportarDadosPage } from './pages/ImportarDadosPage';
import { ListasComitePage } from './pages/ListasComitePage';
import { OcupacoesPage } from './pages/OcupacoesPage';
import {
  createCommitteeListDoc,
  createCompanyEvidenceDoc,
  createImportBatchDoc,
  deleteCommitteeListDoc,
  deleteCompanyEvidenceDoc,
  ensureUserProfile,
  fetchComites2027Versions,
  fetchCommitteeLists,
  fetchCompanyEvidences,
  fetchDataSources,
  fetchImportBatches,
  fetchSenaiCourses,
  publishComite2027VersionDoc,
  saveDataSourceDoc,
  saveSenaiCourseDoc,
  updateCommitteeListDoc,
} from './services/firestoreService';
import {
  CandidateCompany,
  Comite2027Record,
  Comite2027Version,
  CommitteeList,
  CommitteeListStatus,
  CompanyEvidence,
  DataSourceRecord,
  EconomicRecord,
  EmploymentRecord,
  EvidenceType,
  ImportBatch,
  ImportType,
  ListCompanySnapshot,
  NavSectionId,
  SenaiCourse,
  UserProfile,
} from './types';
import { formatTodayBR } from './utils/formatters';

function AppShell() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('emprego');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth state
  const [authLoading, setAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Cross-page navigation filters
  const [pendingCboFilter, setPendingCboFilter] = useState<string | undefined>(undefined);
  const [pendingCnaeFilter, setPendingCnaeFilter] = useState<string | undefined>(undefined);
  const [pendingEmpresasCnae, setPendingEmpresasCnae] = useState<string | undefined>(undefined);

  // Persisted workspace state (merged over baseline reference datasets)
  const [committeeLists, setCommitteeLists] = useState<CommitteeList[]>([]);
  const [evidences, setEvidences] = useState<CompanyEvidence[]>([]);
  const [persistedCourses, setPersistedCourses] = useState<SenaiCourse[]>([]);
  const [persistedSources, setPersistedSources] = useState<DataSourceRecord[]>([]);
  const [importBatches, setImportBatches] = useState<ImportBatch[]>([]);
  const [persistedComiteVersions, setPersistedComiteVersions] = useState<Comite2027Version[]>([]);

  // Auth listener & Firestore hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUserProfile(null);
        setCommitteeLists([]);
        setEvidences([]);
        setPersistedCourses([]);
        setPersistedSources([]);
        setImportBatches([]);
        setPersistedComiteVersions([]);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await ensureUserProfile(
          firebaseUser.uid,
          firebaseUser.displayName || 'Usuário SENAI',
          firebaseUser.email || '',
          firebaseUser.emailVerified
        );
        setUserProfile(profile);

        const isAdmin = profile.role === 'admin';
        const [lists, evs, courses, sources, batches, c27] = await Promise.all([
          fetchCommitteeLists(firebaseUser.uid, isAdmin),
          fetchCompanyEvidences(firebaseUser.uid, isAdmin),
          fetchSenaiCourses(),
          fetchDataSources(),
          fetchImportBatches(),
          fetchComites2027Versions(),
        ]);

        setCommitteeLists(lists);
        setEvidences(evs);
        setPersistedCourses(courses);
        setPersistedSources(sources);
        setImportBatches(batches);
        setPersistedComiteVersions(c27);
      } catch (err) {
        console.error('Erro ao carregar dados do usuário:', err);
        setAuthError('Não foi possível sincronizar os registros com o banco de dados.');
      } finally {
        setAuthLoading(false);
      }
    });

    return unsub;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in error:', err);
      setAuthError('Login cancelado ou bloqueado pelo navegador. Tente novamente.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  // Merge Firestore courses over baseline courses
  const mergedCourses = useMemo(() => {
    const byId = new Map<string, SenaiCourse>();
    INITIAL_SENAI_COURSES.forEach((c) => byId.set(c.id, c));
    persistedCourses.forEach((c) => byId.set(c.id, c));
    return Array.from(byId.values());
  }, [persistedCourses]);

  // Merge Firestore data sources over baseline 9 sources
  const mergedSources = useMemo(() => {
    const byCode = new Map<string, DataSourceRecord>();
    INITIAL_DATA_SOURCES.forEach((s) => byCode.set(s.code, s));
    persistedSources.forEach((s) => byCode.set(s.code, s));
    return INITIAL_DATA_SOURCES.map((base) => byCode.get(base.code) || base);
  }, [persistedSources]);

  // Merge Comitês 2027 versions (newest active first)
  const mergedComiteVersions = useMemo(() => {
    if (persistedComiteVersions.length === 0) return INITIAL_COMITES_2027_VERSIONS;
    const hasActivePersisted = persistedComiteVersions.some((v) => v.status === 'Ativa');
    const baseline = INITIAL_COMITES_2027_VERSIONS.map((v) =>
      hasActivePersisted ? { ...v, status: 'Substituída' as const } : v
    );
    return [...persistedComiteVersions, ...baseline];
  }, [persistedComiteVersions]);

  const activeComiteVersion = useMemo(() => {
    return mergedComiteVersions.find((v) => v.status === 'Ativa') || mergedComiteVersions[0];
  }, [mergedComiteVersions]);

  // Merge any imported batches into live employment / company / economic datasets
  const mergedEmploymentRecords = useMemo(() => {
    let base = [...INITIAL_EMPLOYMENT_RECORDS];
    const empBatches = importBatches.filter((b) => b.importType === 'emprego');
    empBatches.forEach((batch) => {
      if (batch.replaceExisting) {
        base = base.filter((r) => r.ano !== batch.year);
      }
      batch.records.forEach((rec, i) => {
        base.push({
          id: `${batch.id}-${i}`,
          ano: Number(rec.ano) || batch.year,
          uf: String(rec.uf || 'SP'),
          regiao: (rec.regiao as EmploymentRecord['regiao']) || 'Sudeste',
          municipio: String(rec.municipio || ''),
          municipioCodigo: String(rec.municipioCodigo || ''),
          cnaeCodigo: String(rec.cnaeCodigo || ''),
          cnaeDescricao: String(rec.cnaeDescricao || ''),
          cboCodigo: String(rec.cboCodigo || ''),
          cboDescricao: String(rec.cboDescricao || ''),
          vinculosAtivos: rec.vinculosAtivos !== null ? Number(rec.vinculosAtivos) : null,
          admissoes: rec.admissoes !== null ? Number(rec.admissoes) : null,
          desligamentos: rec.desligamentos !== null ? Number(rec.desligamentos) : null,
          fonte: (rec.fonte as EmploymentRecord['fonte']) || 'RAIS',
        });
      });
    });
    return base;
  }, [importBatches]);

  const mergedCompanies = useMemo(() => {
    const base: CandidateCompany[] = [...INITIAL_CANDIDATE_COMPANIES];
    const cnpjBatches = importBatches.filter((b) => b.importType === 'cnpj');
    cnpjBatches.forEach((batch) => {
      batch.records.forEach((rec, i) => {
        base.unshift({
          id: `${batch.id}-${i}`,
          cnpj: String(rec.cnpj || ''),
          cnpjRaiz: String(rec.cnpjRaiz || ''),
          razaoSocial: String(rec.razaoSocial || ''),
          nomeFantasia: String(rec.nomeFantasia || ''),
          uf: String(rec.uf || 'SP'),
          municipio: String(rec.municipio || ''),
          cnaeCodigo: String(rec.cnaeCodigo || ''),
          cnaeDescricao: String(rec.cnaeDescricao || ''),
          tipo: rec.tipo === 'Filial' ? 'Filial' : 'Matriz',
          situacao: 'Ativa',
          porte: String(rec.porte || 'Não informado'),
        });
      });
    });
    return base;
  }, [importBatches]);

  const mergedEconomicRecords = useMemo(() => {
    let base: EconomicRecord[] = [...INITIAL_ECONOMIC_RECORDS];
    const pibBatches = importBatches.filter((b) => b.importType === 'pib');
    pibBatches.forEach((batch) => {
      if (batch.replaceExisting) {
        base = base.filter((r) => r.ano !== batch.year);
      }
      batch.records.forEach((rec, i) => {
        base.unshift({
          id: `${batch.id}-${i}`,
          ano: Number(rec.ano) || batch.year,
          territorio: String(rec.territorio || 'SP'),
          territorioNome: String(rec.territorioNome || ''),
          atividadeEconomica: String(rec.atividadeEconomica || ''),
          valorAdicionadoMil: Number(rec.valorAdicionadoMil) || 0,
          pibTotalMil: Number(rec.pibTotalMil) || 0,
          fonte: rec.fonte === 'CONTAS_REGIONAIS' ? 'CONTAS_REGIONAIS' : 'PIB_MUN',
        });
      });
    });
    return base;
  }, [importBatches]);

  // Firestore mutation handlers
  const handleAddEvidence = async (input: {
    cnpj: string;
    companyName: string;
    type: EvidenceType;
    description: string;
    sourceRef: string;
  }) => {
    if (!userProfile) return;
    const created = await createCompanyEvidenceDoc(
      userProfile.uid,
      userProfile.displayName,
      input
    );
    setEvidences((prev) => [created, ...prev]);
  };

  const handleDeleteEvidence = async (id: string) => {
    await deleteCompanyEvidenceDoc(id);
    setEvidences((prev) => prev.filter((e) => e.id !== id));
  };

  const handleCreateList = async (input: {
    name: string;
    committee: string;
    responsible: string;
    status: CommitteeListStatus;
    notes: string;
  }) => {
    if (!userProfile) return;
    const created = await createCommitteeListDoc(userProfile.uid, {
      ...input,
      companies: [],
    });
    setCommitteeLists((prev) => [created, ...prev]);
  };

  const handleSaveCompaniesToList = async (params: {
    targetListId: string | 'new';
    newListName?: string;
    newCommittee?: string;
    newResponsible?: string;
    companies: ListCompanySnapshot[];
  }) => {
    if (!userProfile) return;
    if (params.targetListId === 'new') {
      const created = await createCommitteeListDoc(userProfile.uid, {
        name: params.newListName || 'Nova lista de comitê',
        committee: params.newCommittee || 'Tecnologia da Informação e Telecomunicações',
        responsible: params.newResponsible || userProfile.displayName,
        status: 'Em levantamento',
        notes: '',
        companies: params.companies,
      });
      setCommitteeLists((prev) => [created, ...prev]);
    } else {
      const target = committeeLists.find((l) => l.id === params.targetListId);
      if (!target) return;
      const byCnpj = new Map<string, ListCompanySnapshot>();
      target.companies.forEach((c) => byCnpj.set(c.cnpj, c));
      params.companies.forEach((c) => byCnpj.set(c.cnpj, c));
      const nextCompanies = Array.from(byCnpj.values());
      await updateCommitteeListDoc(target.id, { companies: nextCompanies });
      setCommitteeLists((prev) =>
        prev.map((l) => (l.id === target.id ? { ...l, companies: nextCompanies } : l))
      );
    }
  };

  const handleUpdateListStatus = async (id: string, status: CommitteeListStatus) => {
    await updateCommitteeListDoc(id, { status });
    setCommitteeLists((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const handleRemoveCompanyFromList = async (listId: string, cnpj: string) => {
    const target = committeeLists.find((l) => l.id === listId);
    if (!target) return;
    const nextCompanies = target.companies.filter((c) => c.cnpj !== cnpj);
    await updateCommitteeListDoc(listId, { companies: nextCompanies });
    setCommitteeLists((prev) =>
      prev.map((l) => (l.id === listId ? { ...l, companies: nextCompanies } : l))
    );
  };

  const handleDeleteList = async (id: string) => {
    await deleteCommitteeListDoc(id);
    setCommitteeLists((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSaveCourse = async (
    course: Omit<SenaiCourse, 'visibility' | 'updatedBy' | 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => {
    if (!userProfile) return;
    const saved = await saveSenaiCourseDoc(userProfile.uid, course, isNew);
    setPersistedCourses((prev) => {
      const filtered = prev.filter((c) => c.id !== saved.id);
      return [...filtered, saved];
    });
  };

  const handleSaveDataSource = async (
    source: Omit<DataSourceRecord, 'visibility' | 'updatedBy' | 'updatedAt'>
  ) => {
    if (!userProfile) return;
    const saved = await saveDataSourceDoc(userProfile.uid, source);
    setPersistedSources((prev) => {
      const filtered = prev.filter((s) => s.code !== saved.code);
      return [...filtered, saved];
    });
  };

  const handleCommitImport = async (input: {
    importType: ImportType;
    fileName: string;
    sourceCode: string;
    year: number;
    replaceExisting: boolean;
    rowsRead: number;
    rowsValid: number;
    rowsRejected: number;
    records: Record<string, unknown>[];
  }) => {
    if (!userProfile) return;
    const batch = await createImportBatchDoc(userProfile.uid, userProfile.displayName, input);
    setImportBatches((prev) => [batch, ...prev]);

    // Update corresponding Data Source timestamp (without altering validation status, per spec)
    const targetCode =
      input.importType === 'emprego'
        ? 'RAIS'
        : input.importType === 'cnpj'
        ? 'CNPJ'
        : 'PIB_MUN';
    const currentSource = mergedSources.find((s) => s.code === targetCode);
    if (currentSource) {
      const yearStr = String(input.year);
      const updatedPeriods = currentSource.periods.includes(yearStr)
        ? currentSource.periods
        : `${currentSource.periods}, ${yearStr}`;
      await handleSaveDataSource({
        ...currentSource,
        periods: updatedPeriods,
        lastUpdatedLabel: `Atualizada em ${formatTodayBR()}`,
      });
    }
  };

  const handlePublishComite2027Version = async (input: {
    label: string;
    lineCount: number;
    competencias: string;
    importedAtLabel: string;
    summaryRows: Comite2027Record[];
  }) => {
    if (!userProfile) return;
    const prevActiveIds = persistedComiteVersions
      .filter((v) => v.status === 'Ativa')
      .map((v) => v.id);
    const created = await publishComite2027VersionDoc(userProfile.uid, prevActiveIds, input);
    setPersistedComiteVersions((prev) => [
      created,
      ...prev.map((v) => ({ ...v, status: 'Substituída' as const })),
    ]);
  };

  const clearExternalEmpregoFilters = useCallback(() => {
    setPendingCboFilter(undefined);
    setPendingCnaeFilter(undefined);
  }, []);

  const clearExternalEmpresasFilters = useCallback(() => {
    setPendingEmpresasCnae(undefined);
  }, []);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F9F8F5] text-[#1C1D1B]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        userProfile={userProfile}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((v) => !v)}
      />

      <main className="flex-1 min-w-0">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10">
          {authError && (
            <div className="mb-6 bg-[#FDF4F4] border border-[#EFC8C8] rounded-xl px-4 py-3 text-[12.5px] text-[#9B2C2C] flex items-center justify-between gap-3">
              <span>{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="text-[12px] font-medium underline"
              >
                Fechar
              </button>
            </div>
          )}

          {activeSection === 'emprego' && (
            <EmpregoPage
              employmentRecords={mergedEmploymentRecords}
              courses={mergedCourses}
              dataSources={mergedSources}
              activeComiteVersion={activeComiteVersion}
              initialCboFilter={pendingCboFilter}
              initialCnaeFilter={pendingCnaeFilter}
              onNavigate={setActiveSection}
              onClearExternalFilters={clearExternalEmpregoFilters}
            />
          )}

          {activeSection === 'empresas' && (
            <EmpresasCandidatasPage
              companies={mergedCompanies}
              evidences={evidences}
              committeeLists={committeeLists}
              userProfile={userProfile}
              initialCnaeFilter={pendingEmpresasCnae}
              onClearExternalFilters={clearExternalEmpresasFilters}
              onRequestSignIn={handleSignIn}
              onAddEvidence={handleAddEvidence}
              onDeleteEvidence={handleDeleteEvidence}
              onSaveCompaniesToList={handleSaveCompaniesToList}
            />
          )}

          {activeSection === 'listas' && (
            <ListasComitePage
              lists={committeeLists}
              userProfile={userProfile}
              onRequestSignIn={handleSignIn}
              onNavigate={setActiveSection}
              onCreateList={handleCreateList}
              onUpdateListStatus={handleUpdateListStatus}
              onRemoveCompanyFromList={handleRemoveCompanyFromList}
              onDeleteList={handleDeleteList}
            />
          )}

          {activeSection === 'contexto' && (
            <ContextoEconomicoPage economicRecords={mergedEconomicRecords} />
          )}

          {activeSection === 'ocupacoes' && (
            <OcupacoesPage
              onConsultCbo={(cbo) => {
                setPendingCboFilter(cbo);
                setActiveSection('emprego');
              }}
            />
          )}

          {activeSection === 'atividades' && (
            <AtividadesPage
              onConsultCnaeEmprego={(cnae) => {
                setPendingCnaeFilter(cnae);
                setActiveSection('emprego');
              }}
              onConsultCnaeEmpresas={(cnae) => {
                setPendingEmpresasCnae(cnae);
                setActiveSection('empresas');
              }}
            />
          )}

          {activeSection === 'cursos' && (
            <CursosSenaiPage
              courses={mergedCourses}
              userProfile={userProfile}
              onRequestSignIn={handleSignIn}
              onSaveCourse={handleSaveCourse}
            />
          )}

          {activeSection === 'fontes' && (
            <FontesDadosPage
              sources={mergedSources}
              userProfile={userProfile}
              onRequestSignIn={handleSignIn}
              onSaveSource={handleSaveDataSource}
            />
          )}

          {activeSection === 'importar' && (
            <ImportarDadosPage
              importBatches={importBatches}
              userProfile={userProfile}
              onRequestSignIn={handleSignIn}
              onCommitImport={handleCommitImport}
            />
          )}

          {activeSection === 'comites2027' && (
            <Comites2027Page
              versions={mergedComiteVersions}
              activeVersion={activeComiteVersion}
              userProfile={userProfile}
              onRequestSignIn={handleSignIn}
              onPublishVersion={handlePublishComite2027Version}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
