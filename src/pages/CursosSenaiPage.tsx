import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { CBO_CATALOG } from '../data/referenceData';
import { CourseOccupationMapping, SenaiCourse, UserProfile } from '../types';

interface CursosSenaiPageProps {
  courses: SenaiCourse[];
  userProfile: UserProfile | null;
  onRequestSignIn: () => void;
  onSaveCourse: (
    course: Omit<SenaiCourse, 'visibility' | 'updatedBy' | 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
}

export const CursosSenaiPage: React.FC<CursosSenaiPageProps> = ({
  courses,
  userProfile,
  onRequestSignIn,
  onSaveCourse,
}) => {
  const isAdmin = userProfile?.role === 'admin';

  // Edit / New course modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<SenaiCourse | null>(null);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [eixo, setEixo] = useState('');
  const [workloadHours, setWorkloadHours] = useState(1200);
  const [saving, setSaving] = useState(false);

  // Add occupation modal
  const [occModalCourse, setOccModalCourse] = useState<SenaiCourse | null>(null);
  const [selectedCbo, setSelectedCbo] = useState(CBO_CATALOG[0].codigo);
  const [justificativa, setJustificativa] = useState('');
  const [occStatus, setOccStatus] = useState<'Validado' | 'Pendente'>('Pendente');

  const requireAdmin = (): boolean => {
    if (!userProfile) {
      onRequestSignIn();
      return false;
    }
    return isAdmin;
  };

  const openNewCourse = () => {
    if (!requireAdmin()) return;
    setEditingCourse(null);
    setName('');
    setArea('');
    setEixo('');
    setWorkloadHours(1200);
    setCourseModalOpen(true);
  };

  const openEditCourse = (course: SenaiCourse) => {
    if (!requireAdmin()) return;
    setEditingCourse(course);
    setName(course.name);
    setArea(course.area);
    setEixo(course.eixo);
    setWorkloadHours(course.workloadHours);
    setCourseModalOpen(true);
  };

  const handleSaveCourseForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAdmin()) return;
    setSaving(true);
    try {
      await onSaveCourse(
        {
          id: editingCourse ? editingCourse.id : `curso_${Date.now()}`,
          name: name.trim(),
          area: area.trim().toUpperCase(),
          eixo: eixo.trim(),
          workloadHours: Number(workloadHours) || 1200,
          occupations: editingCourse ? editingCourse.occupations : [],
        },
        !editingCourse
      );
      setCourseModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenAddOccupation = (course: SenaiCourse) => {
    if (!requireAdmin()) return;
    setOccModalCourse(course);
    setSelectedCbo(CBO_CATALOG[0].codigo);
    setJustificativa('');
    setOccStatus('Pendente');
  };

  const handleAddOccupationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occModalCourse || !requireAdmin()) return;
    const cbo = CBO_CATALOG.find((c) => c.codigo === selectedCbo);
    if (!cbo) return;
    if (occModalCourse.occupations.some((o) => o.cboCodigo === cbo.codigo)) {
      setOccModalCourse(null);
      return;
    }

    setSaving(true);
    try {
      const newOcc: CourseOccupationMapping = {
        cboCodigo: cbo.codigo,
        cboTitulo: cbo.titulo,
        justificativa: justificativa.trim() || 'Correspondência registrada pela equipe técnica.',
        status: isAdmin ? occStatus : 'Pendente',
        validatedBy: occStatus === 'Validado' ? userProfile?.displayName : undefined,
      };
      await onSaveCourse(
        {
          ...occModalCourse,
          occupations: [...occModalCourse.occupations, newOcc],
        },
        false
      );
      setOccModalCourse(null);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleValidation = async (course: SenaiCourse, cboCodigo: string) => {
    if (!requireAdmin()) return;
    const updatedOccupations = course.occupations.map((o) =>
      o.cboCodigo === cboCodigo
        ? {
            ...o,
            status: (o.status === 'Validado' ? 'Pendente' : 'Validado') as 'Validado' | 'Pendente',
            validatedBy: o.status === 'Validado' ? '' : userProfile?.displayName || 'Administração',
          }
        : o
    );
    await onSaveCourse({ ...course, occupations: updatedOccupations }, false);
  };

  const handleRemoveOccupation = async (course: SenaiCourse, cboCodigo: string) => {
    if (!requireAdmin()) return;
    const updatedOccupations = course.occupations.filter((o) => o.cboCodigo !== cboCodigo);
    await onSaveCourse({ ...course, occupations: updatedOccupations }, false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#7D8077]">REFERÊNCIAS</p>
          <h2 className="font-editorial text-[34px] text-[#1C1D1B] leading-[1.15] mt-1">
            Cursos SENAI
          </h2>
          <p className="text-[13.5px] text-[#5B5D56] leading-relaxed mt-2">
            Cadastro editável de cursos técnicos e áreas. Cada curso pode ser associado a uma ou
            mais ocupações da CBO, com justificativa e status de validação.
          </p>
        </div>

        <div className="flex flex-col items-stretch sm:items-end gap-3 shrink-0">
          <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-3 min-w-[200px]">
            <p className="text-[10px] font-semibold tracking-[0.1em] text-[#84867E]">PERFIL</p>
            <p className="text-[13px] font-semibold text-[#1C1D1B] mt-1">
              {isAdmin ? 'Administração' : userProfile ? 'Consulta técnica' : 'Modo consulta'}
            </p>
            <p className="text-[11.5px] text-[#6B6E67] mt-0.5">
              {isAdmin
                ? 'Pode validar correspondências'
                : 'Validação restrita à administração'}
            </p>
          </div>

          <button
            type="button"
            onClick={openNewCourse}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Novo curso
          </button>
        </div>
      </div>

      {/* Course Cards */}
      <div className="space-y-4">
        {courses.map((course) => {
          const validCount = course.occupations.filter((o) => o.status === 'Validado').length;
          return (
            <div
              key={course.id}
              className="bg-white border border-[#E5E2D9] rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.1em] text-[#7D8077]">
                    {course.area}
                  </p>
                  <h3 className="font-editorial text-[21px] text-[#1C1D1B] leading-snug mt-0.5">
                    {course.name}
                  </h3>
                  <p className="text-[12px] text-[#7D8077] mt-0.5 tabular-nums">
                    {course.eixo} · {course.workloadHours} h
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <span
                    className={`text-[11.5px] font-medium px-2.5 py-1 rounded-md border ${
                      validCount > 0
                        ? 'bg-[#EAF5F0] text-[#145348] border-[#C5E2D6]'
                        : 'bg-[#FFF9EB] text-[#9A6B16] border-[#EFE0B5]'
                    }`}
                  >
                    {validCount > 0
                      ? `${validCount} validada(s)`
                      : 'Sem correspondência validada'}
                  </span>

                  <button
                    type="button"
                    onClick={() => openEditCourse(course)}
                    className="px-3 py-1.5 text-[12px] font-medium text-[#3C3F39] bg-white border border-[#DCD8CD] rounded-lg hover:bg-[#F7F5F0]"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenAddOccupation(course)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium text-[#1C1D1B] bg-[#F4F2EC] border border-[#E5E2D9] rounded-lg hover:bg-[#EAE7DF]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ocupação
                  </button>
                </div>
              </div>

              {/* Associated CBOs */}
              <div className="pt-3 border-t border-[#EFECE4]">
                {course.occupations.length === 0 ? (
                  <p className="text-[12px] text-[#84867E]">
                    Nenhuma ocupação CBO associada ainda.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2.5">
                    {course.occupations.map((occ) => (
                      <div
                        key={occ.cboCodigo}
                        title={occ.justificativa}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2D9] text-[12px]"
                      >
                        <span className="font-mono-code font-medium text-[#1C1D1B]">
                          {occ.cboCodigo}
                        </span>
                        <span className="text-[#4F524B] max-w-[240px] truncate">
                          {occ.cboTitulo}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleValidation(course, occ.cboCodigo)}
                          title={
                            isAdmin
                              ? 'Clique para alternar entre Validado e Pendente'
                              : 'Apenas Administração pode alterar o status de validação'
                          }
                          className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded border transition-colors ${
                            occ.status === 'Validado'
                              ? 'bg-[#EAF5F0] text-[#145348] border-[#C5E2D6] hover:bg-[#DCEEE6]'
                              : 'bg-[#FFF9EB] text-[#9A6B16] border-[#EFE0B5] hover:bg-[#FDF2D3]'
                          }`}
                        >
                          {occ.status === 'Validado' && <Check className="w-3 h-3" />}
                          {occ.status}
                        </button>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOccupation(course, occ.cboCodigo)}
                            aria-label={`Remover ${occ.cboCodigo}`}
                            className="text-[#84867E] hover:text-[#9B2C2C] pl-0.5"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <p className="text-[11.5px] text-[#7D8077]">
        A correspondência entre curso e ocupação é uma decisão técnica registrada pela equipe. O
        status &ldquo;validado&rdquo; só pode ser atribuído pelo perfil de administração.
      </p>

      {/* Create/Edit Course Modal */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setCourseModalOpen(false)}
          />
          <form
            onSubmit={handleSaveCourseForm}
            className="relative z-10 w-full max-w-md bg-white border border-[#E5E2D9] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-[22px] text-[#1C1D1B]">
                {editingCourse ? 'Editar curso SENAI' : 'Novo curso SENAI'}
              </h3>
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                className="p-1 rounded-lg text-[#6B6E67] hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Nome do curso
              </label>
              <input
                required
                minLength={2}
                maxLength={140}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Técnico em Automação Industrial"
                className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Área tecnológica
              </label>
              <input
                required
                minLength={2}
                maxLength={100}
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Ex.: AUTOMAÇÃO E MECATRÔNICA"
                className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                  Eixo tecnológico
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={eixo}
                  onChange={(e) => setEixo(e.target.value)}
                  placeholder="Controle e Processos Industriais"
                  className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                  Carga (h)
                </label>
                <input
                  type="number"
                  required
                  min={40}
                  max={5000}
                  value={workloadHours}
                  onChange={(e) => setWorkloadHours(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCD8CD] text-[13px] tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                className="px-4 py-2 text-[12.5px] font-medium text-[#4F524B] border border-[#DCD8CD] rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-[12.5px] font-medium text-white bg-[#145348] rounded-lg hover:bg-[#0F3F37] disabled:opacity-60"
              >
                {saving ? 'Salvando...' : 'Salvar curso'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Occupation Modal */}
      {occModalCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setOccModalCourse(null)}
          />
          <form
            onSubmit={handleAddOccupationSubmit}
            className="relative z-10 w-full max-w-md bg-white border border-[#E5E2D9] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-[21px] text-[#1C1D1B]">Associar ocupação CBO</h3>
                <p className="text-[12px] text-[#6B6E67]">{occModalCourse.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setOccModalCourse(null)}
                className="p-1 rounded-lg text-[#6B6E67] hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Ocupação (CBO)
              </label>
              <select
                value={selectedCbo}
                onChange={(e) => setSelectedCbo(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
              >
                {CBO_CATALOG.map((c) => (
                  <option key={c.codigo} value={c.codigo}>
                    {c.codigo} · {c.titulo}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Status de validação
              </label>
              <select
                value={occStatus}
                onChange={(e) => setOccStatus(e.target.value as 'Validado' | 'Pendente')}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#DCD8CD] text-[13px]"
              >
                <option value="Pendente">Pendente</option>
                <option value="Validado">Validado (Administração)</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#4F524B] mb-1">
                Justificativa técnica
              </label>
              <textarea
                rows={3}
                maxLength={400}
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
                placeholder="Descreva a aderência entre o perfil profissional do curso e as atribuições da CBO."
                className="w-full p-2.5 rounded-lg border border-[#DCD8CD] text-[13px]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOccModalCourse(null)}
                className="px-4 py-2 text-[12.5px] font-medium text-[#4F524B] border border-[#DCD8CD] rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-[12.5px] font-medium text-white bg-[#145348] rounded-lg hover:bg-[#0F3F37]"
              >
                {saving ? 'Salvando...' : 'Associar ocupação'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
