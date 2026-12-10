/** Tipos espelhando os DTOs da Locus API (Spring Boot, /api/v1). */
export type Perfil = 'USUARIO' | 'PROFISSIONAL' | 'GESTOR' | 'ADMIN';
export type TipoUsuario = 'COMUNIDADE' | 'ALUNO' | 'FUNCIONARIO';
export type CategoriaServico = 'PSICOLOGIA' | 'FISIOTERAPIA' | 'ESTETICA' | 'ODONTOLOGIA';
export type TipoCusto = 'GRATUITO' | 'PRECO_SOCIAL' | 'PAGO';
export type StatusHorario = 'LIBERADO' | 'RESERVADO' | 'BLOQUEADO';
export type StatusAgendamento =
  | 'PENDENTE'
  | 'CONFIRMADO'
  | 'RECUSADO'
  | 'CANCELADO'
  | 'COMPARECEU'
  | 'NAO_COMPARECEU';

export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  telefone?: string | null;
  tipoUsuario: TipoUsuario;
  perfil: Perfil;
  provedorAuth: 'LOCAL' | 'GOOGLE' | 'MICROSOFT';
  idInstituicao?: number | null;
  ativo: boolean;
  institucional: boolean;
  dataCadastro: string;
}

export interface TokenResponse {
  accessToken: string;
  tipo: string;
  expiraEmSegundos: number;
  usuario: UsuarioResponse;
}

export interface PaginaResponse<T> {
  conteudo: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface InstituicaoResponse {
  id: number;
  nome: string;
  endereco: string;
  telefone?: string | null;
  email?: string | null;
  site?: string | null;
}

export interface OfertaResumoResponse {
  id: number;
  idServico: number;
  nome: string;
  categoria: CategoriaServico;
  tipoCusto: TipoCusto;
  valor?: number | null;
  publicoAtendido?: string | null;
  instituicao: string;
  ativo: boolean;
}

export interface OfertaDetalheResponse {
  id: number;
  idServico: number;
  nome: string;
  categoria: CategoriaServico;
  descricao?: string | null;
  publicoAtendido?: string | null;
  tipoCusto: TipoCusto;
  valor?: number | null;
  formaContato?: string | null;
  ativo: boolean;
  instituicao: InstituicaoResponse;
}

export interface VagaResponse {
  id: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  status: StatusHorario;
  idProfissional?: number | null;
  profissional?: string | null;
  tipoVinculo?: string | null;
}

export interface AgendamentoResponse {
  id: number;
  status: StatusAgendamento;
  dataSolicitacao: string;
  observacoes?: string | null;
  motivo?: string | null;
  idVaga: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  idOferta: number;
  servico: string;
  categoria: CategoriaServico;
  instituicao: string;
  profissional?: string | null;
  idPaciente?: number | null;
  paciente?: string | null;
  emailPaciente?: string | null;
  telefonePaciente?: string | null;
  tipoPaciente?: TipoUsuario | null;
}

/** Extrai a mensagem amigável de um erro da API (ProblemDetail). */
export function apiErrorMessage(error: unknown, fallback = 'Não foi possível concluir a operação.'): string {
  const err = error as {
    status?: number;
    error?: { detail?: string; title?: string; erros?: Record<string, string> };
  };
  if (err?.status === 0) return 'Servidor indisponível. Verifique sua conexão e tente novamente.';
  const body = err?.error;
  if (body && typeof body === 'object') {
    if (body.erros && typeof body.erros === 'object') {
      const first = Object.values(body.erros)[0];
      if (first) return String(first);
    }
    if (body.detail) return body.detail;
    if (body.title) return body.title;
  }
  return fallback;
}
