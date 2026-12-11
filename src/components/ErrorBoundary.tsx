import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Erro inesperado ao renderizar o painel.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Ocorreu uma falha inesperada na operação.';
      if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendly = 'Permissão insuficiente para concluir esta operação no banco de dados. Verifique seu perfil de acesso.';
      }
      return (
        <div className="min-h-screen bg-[#F9F8F5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5E2D9] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#9B2C2C]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="font-editorial text-xl text-[#1C1D1B]">Não foi possível exibir esta visualização</h2>
            </div>
            <p className="text-sm text-[#5B5D56] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#145348] text-white hover:bg-[#0F3F37] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Tentar novamente
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
