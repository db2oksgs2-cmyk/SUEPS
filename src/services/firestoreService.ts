import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isBootstrappedAdmin,
  OperationType,
} from '../lib/firebase';
import {
  Comite2027Version,
  CommitteeList,
  CompanyEvidence,
  DataSourceRecord,
  ImportBatch,
  SenaiCourse,
  UserProfile,
} from '../types';

function clampStr(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string,
  emailVerified: boolean
): Promise<UserProfile> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    const isAdminUser = isBootstrappedAdmin(email, emailVerified);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return {
        ...data,
        role: isAdminUser ? 'admin' : data.role,
      };
    }
    const profile: UserProfile = {
      uid,
      displayName: clampStr(displayName || email.split('@')[0] || 'Usuário', 120),
      email: clampStr(email, 160),
      role: isAdminUser ? 'admin' : 'analista',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCommitteeLists(uid: string, isAdmin: boolean): Promise<CommitteeList[]> {
  const path = 'committee_lists';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CommitteeList, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCommitteeListDoc(
  uid: string,
  input: Omit<CommitteeList, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<CommitteeList> {
  const id = makeDocId('list');
  const path = `committee_lists/${id}`;
  try {
    const payload = {
      name: clampStr(input.name, 120),
      committee: clampStr(input.committee, 120),
      responsible: clampStr(input.responsible, 100),
      status: input.status,
      notes: clampStr(input.notes, 1000),
      companies: input.companies.slice(0, 100),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'committee_lists', id), payload);
    return { ...payload, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCommitteeListDoc(
  listId: string,
  updates: Partial<Pick<CommitteeList, 'name' | 'committee' | 'responsible' | 'status' | 'notes' | 'companies'>>
): Promise<void> {
  const path = `committee_lists/${listId}`;
  try {
    const sanitized: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.name !== undefined) sanitized.name = clampStr(updates.name, 120);
    if (updates.committee !== undefined) sanitized.committee = clampStr(updates.committee, 120);
    if (updates.responsible !== undefined) sanitized.responsible = clampStr(updates.responsible, 100);
    if (updates.status !== undefined) sanitized.status = updates.status;
    if (updates.notes !== undefined) sanitized.notes = clampStr(updates.notes, 1000);
    if (updates.companies !== undefined) sanitized.companies = updates.companies.slice(0, 100);

    await updateDoc(doc(db, 'committee_lists', listId), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCommitteeListDoc(listId: string): Promise<void> {
  const path = `committee_lists/${listId}`;
  try {
    await deleteDoc(doc(db, 'committee_lists', listId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCompanyEvidences(uid: string, isAdmin: boolean): Promise<CompanyEvidence[]> {
  const path = 'company_evidences';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(200))
      : query(collection(db, path), where('authorId', '==', uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CompanyEvidence, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCompanyEvidenceDoc(
  uid: string,
  authorName: string,
  input: Omit<CompanyEvidence, 'id' | 'authorId' | 'authorName' | 'createdAt'>
): Promise<CompanyEvidence> {
  const id = makeDocId('ev');
  const path = `company_evidences/${id}`;
  try {
    const payload = {
      cnpj: clampStr(input.cnpj, 18),
      companyName: clampStr(input.companyName, 180),
      type: input.type,
      description: clampStr(input.description, 800),
      sourceRef: clampStr(input.sourceRef, 240),
      authorId: uid,
      authorName: clampStr(authorName, 120),
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'company_evidences', id), payload);
    return { ...payload, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCompanyEvidenceDoc(evidenceId: string): Promise<void> {
  const path = `company_evidences/${evidenceId}`;
  try {
    await deleteDoc(doc(db, 'company_evidences', evidenceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSenaiCourses(): Promise<SenaiCourse[]> {
  const path = 'senai_courses';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'workspace'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<SenaiCourse, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSenaiCourseDoc(
  uid: string,
  course: Omit<SenaiCourse, 'visibility' | 'updatedBy' | 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<SenaiCourse> {
  const id = isNew ? makeDocId('curso') : course.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `senai_courses/${id}`;
  try {
    const ref = doc(db, 'senai_courses', id);
    const sanitizedOccupations = course.occupations.slice(0, 30).map((o) => ({
      cboCodigo: clampStr(o.cboCodigo, 20),
      cboTitulo: clampStr(o.cboTitulo, 160),
      justificativa: clampStr(o.justificativa, 400),
      status: o.status,
      validatedBy: clampStr(o.validatedBy || '', 120),
    }));

    const existingSnap = isNew ? null : await getDoc(ref);
    if (!existingSnap || !existingSnap.exists()) {
      const payload = {
        name: clampStr(course.name, 140),
        area: clampStr(course.area, 100),
        eixo: clampStr(course.eixo, 100),
        workloadHours: Math.max(40, Math.min(5000, Number(course.workloadHours) || 1200)),
        occupations: sanitizedOccupations,
        visibility: 'workspace' as const,
        updatedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return { ...payload, id };
    } else {
      await updateDoc(ref, {
        name: clampStr(course.name, 140),
        area: clampStr(course.area, 100),
        eixo: clampStr(course.eixo, 100),
        workloadHours: Math.max(40, Math.min(5000, Number(course.workloadHours) || 1200)),
        occupations: sanitizedOccupations,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
      return {
        ...course,
        id,
        occupations: sanitizedOccupations,
        visibility: 'workspace',
        updatedBy: uid,
      };
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSenaiCourseDoc(courseId: string): Promise<void> {
  const path = `senai_courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'senai_courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchDataSources(): Promise<DataSourceRecord[]> {
  const path = 'data_sources';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'workspace'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<DataSourceRecord, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDataSourceDoc(
  uid: string,
  source: Omit<DataSourceRecord, 'visibility' | 'updatedBy' | 'updatedAt'>
): Promise<DataSourceRecord> {
  const id = source.code.replace(/[^A-Z0-9_]/g, '');
  const path = `data_sources/${id}`;
  try {
    const ref = doc(db, 'data_sources', id);
    const payload = {
      code: id,
      name: clampStr(source.name, 160),
      provider: clampStr(source.provider, 100),
      status: source.status,
      periods: clampStr(source.periods, 120),
      lastUpdatedLabel: clampStr(source.lastUpdatedLabel, 80),
      coverage: clampStr(source.coverage, 240),
      notes: clampStr(source.notes, 600),
      visibility: 'workspace' as const,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    };
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        status: payload.status,
        periods: payload.periods,
        lastUpdatedLabel: payload.lastUpdatedLabel,
        coverage: payload.coverage,
        notes: payload.notes,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
    return { ...payload, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchImportBatches(): Promise<ImportBatch[]> {
  const path = 'import_batches';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'workspace'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ImportBatch, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createImportBatchDoc(
  uid: string,
  authorName: string,
  input: Omit<ImportBatch, 'id' | 'visibility' | 'authorId' | 'authorName' | 'createdAt'>
): Promise<ImportBatch> {
  const id = makeDocId('imp');
  const path = `import_batches/${id}`;
  try {
    const payload = {
      importType: input.importType,
      fileName: clampStr(input.fileName, 180),
      sourceCode: clampStr(input.sourceCode, 40),
      year: Number(input.year) || 2025,
      replaceExisting: Boolean(input.replaceExisting),
      rowsRead: Math.max(0, Number(input.rowsRead) || 0),
      rowsValid: Math.max(0, Number(input.rowsValid) || 0),
      rowsRejected: Math.max(0, Number(input.rowsRejected) || 0),
      records: input.records.slice(0, 200),
      visibility: 'workspace' as const,
      authorId: uid,
      authorName: clampStr(authorName, 120),
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'import_batches', id), payload);
    return { ...payload, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchComites2027Versions(): Promise<Comite2027Version[]> {
  const path = 'comites_2027_versions';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'workspace'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Comite2027Version, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function publishComite2027VersionDoc(
  uid: string,
  existingPersistedIds: string[],
  input: Omit<Comite2027Version, 'id' | 'status' | 'visibility' | 'authorId' | 'createdAt' | 'updatedAt'>
): Promise<Comite2027Version> {
  const id = makeDocId('c27');
  const path = `comites_2027_versions/${id}`;
  try {
    const batch = writeBatch(db);
    for (const prevId of existingPersistedIds) {
      batch.update(doc(db, 'comites_2027_versions', prevId), {
        status: 'Substituída',
        updatedAt: serverTimestamp(),
      });
    }
    const payload = {
      label: clampStr(input.label, 160),
      status: 'Ativa' as const,
      lineCount: Math.max(1, Number(input.lineCount) || 1),
      competencias: clampStr(input.competencias, 80),
      importedAtLabel: clampStr(input.importedAtLabel, 40),
      summaryRows: input.summaryRows.slice(0, 150),
      visibility: 'workspace' as const,
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(doc(db, 'comites_2027_versions', id), payload);
    await batch.commit();
    return { ...payload, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
