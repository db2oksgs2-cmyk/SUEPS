import React from 'react';
import {
  Activity,
  BarChart2,
  Building2,
  Database,
  FileText,
  GraduationCap,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { NavSectionId, UserProfile } from '../types';

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  userProfile: UserProfile | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

interface NavGroup {
  label: string;
  items: {
    id: NavSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'ANÁLISE',
    items: [
      { id: 'emprego', label: 'Emprego e Contratações', icon: Activity },
      { id: 'empresas', label: 'Empresas Candidatas', icon: Building2 },
      { id: 'listas', label: 'Listas por Comitê', icon: LayoutGrid },
      { id: 'contexto', label: 'Contexto Econômico', icon: TrendingUp },
    ],
  },
  {
    label: 'REFERÊNCIAS',
    items: [
      { id: 'ocupacoes', label: 'Ocupações (CBO)', icon: LayoutGrid },
      { id: 'atividades', label: 'Atividades (CNAE)', icon: BarChart2 },
      { id: 'cursos', label: 'Cursos SENAI', icon: GraduationCap },
    ],
  },
  {
    label: 'ADMINISTRAÇÃO',
    items: [
      { id: 'fontes', label: 'Fontes de Dados', icon: Database },
      { id: 'importar', label: 'Importar Dados', icon: Upload },
      { id: 'comites2027', label: 'Comitês 2027', icon: FileText },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  userProfile,
  authLoading,
  onSignIn,
  onSignOut,
  mobileOpen,
  onToggleMobile,
}) => {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F4F2EC] border-r border-[#E5E2D9] w-[248px] shrink-0 select-none">
      {/* Brand Lockup */}
      <div className="px-5 pt-5 pb-4 flex items-start justify-between">
        <div>
          <p className="text-[10px] tracking-[0.12em] text-[#7D8077] font-medium">
            SENAI · ITINERÁRIO NACIONAL
          </p>
          <h1 className="font-editorial text-[21px] text-[#1C1D1B] leading-tight mt-0.5">
            Painel Nacional
          </h1>
          <p className="text-[11px] text-[#7D8077] mt-0.5">Emprego e Empresas</p>
        </div>
        <button
          type="button"
          onClick={onToggleMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#5B5D56] hover:bg-[#EAE7DF]"
          aria-label="Fechar menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-6" aria-label="Navegação principal">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 mb-2 text-[10px] font-semibold tracking-[0.12em] text-[#8A8D84]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSection(item.id);
                        if (mobileOpen) onToggleMobile();
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#E3ECE7] text-[#145348] font-medium'
                          : 'text-[#4F524B] hover:bg-[#ECEAE2] hover:text-[#1C1D1B]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#145348]' : 'text-[#84867E]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer User Account */}
      <div className="px-4 py-3.5 border-t border-[#E5E2D9] bg-[#F1EFE8]">
        {authLoading ? (
          <div className="h-9 rounded-lg bg-[#E5E2D9]/60 animate-pulse" />
        ) : userProfile ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-[#1C1D1B] truncate">
                {userProfile.displayName}
              </p>
              <p className="text-[11px] text-[#7A7D74] truncate">
                {userProfile.role === 'admin' ? 'Administração' : 'Consulta técnica'}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sair da conta"
              aria-label="Sair da conta"
              className="p-2 rounded-lg text-[#7A7D74] hover:text-[#1C1D1B] hover:bg-[#E5E2D9]/70 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#6A6D65]">
              <span>Modo consulta</span>
              <span>Nuvem desconectada</span>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              Entrar com Google
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#F4F2EC] border-b border-[#E5E2D9]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobile}
            className="p-2 -ml-1 rounded-lg text-[#1C1D1B] hover:bg-[#E6E3DA]"
            aria-label="Abrir navegação"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-editorial text-lg text-[#1C1D1B] truncate">Painel Nacional</span>
        </div>
        {!userProfile && !authLoading && (
          <button
            type="button"
            onClick={onSignIn}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#145348] text-white whitespace-nowrap shrink-0"
          >
            Entrar
          </button>
        )}
      </div>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex h-screen sticky top-0 shrink-0">{sidebarContent}</aside>

      {/* Mobile Overlay Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onToggleMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
