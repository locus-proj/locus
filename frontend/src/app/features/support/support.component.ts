import { DOCUMENT } from '@angular/common';
import {
  Component,
  afterRenderEffect,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

const topics = [
  {
    id: 'agendamentos',
    title: 'Agendamentos',
    summary: 'Marcar, remarcar, cancelar e fila de espera',
    links: [
      { label: 'Meus agendamentos', path: '/perfil' },
      { label: 'Buscar atendimento', path: '/servicos' },
    ],
  },
  {
    id: 'conta',
    title: 'Conta e acesso',
    summary: 'Cadastro, senha e dados pessoais',
    links: [
      { label: 'Criar conta', path: '/auth/cadastro' },
      { label: 'Recuperar senha', path: '/auth/alterar-senha' },
      { label: 'Editar perfil', path: '/perfil/editar' },
    ],
  },
  {
    id: 'clinicas',
    title: 'Clínicas e serviços',
    summary: 'Unidades, especialidades, preços e horários',
    links: [{ label: 'Ver clínicas e serviços', path: '/servicos' }],
  },
  {
    id: 'privacidade',
    title: 'Privacidade',
    summary: 'Uso dos seus dados e exclusão de conta',
    description:
      'A exclusão de conta e o gerenciamento de dados dependem da integração com o back-end.',
  },
  {
    id: 'acessibilidade',
    title: 'Acessibilidade',
    summary: 'Recursos de navegação e suporte assistido',
    description:
      'Use Tab para percorrer os controles e Enter para abrir links. O canal de suporte assistido ainda está indisponível.',
  },
];

const questions = [
  {
    question: 'Como remarco ou cancelo uma consulta?',
    answer:
      'Acesse o perfil, abra Meus Agendamentos e escolha Reagendar ou Cancelar. Cancelamentos com menos de 24 horas de antecedência dependem da política da clínica.',
  },
  {
    question: 'O agendamento pelo Locus tem custo?',
    answer:
      'Usar o Locus para agendar é gratuito. Consulte a página da clínica para ver se o atendimento é gratuito ou tem algum custo.',
  },
  {
    question: 'Preciso levar algum documento?',
    answer:
      'Confira a seção Requisitos de Acesso na página da clínica para saber quais documentos são necessários.',
  },
  {
    question: 'Minha clínica não aparece na busca. O que faço?',
    answer:
      'Confira o nome ou a especialidade e tente limpar os filtros. A listagem reúne as clínicas cadastradas no Locus.',
  },
  {
    question: 'Como excluo minha conta e meus dados?',
    answer:
      'A exclusão da conta ainda não está disponível. Ela depende da integração do gerenciamento de dados com o back-end.',
  },
];

function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

@Component({
  selector: 'app-support',
  imports: [RouterLink],
  templateUrl: './support.component.html',
  styleUrl: './support.component.scss',
})
export class SupportComponent {
  private readonly document = inject(DOCUMENT);
  protected readonly fragment = toSignal(inject(ActivatedRoute).fragment);
  protected readonly search = linkedSignal({ source: this.fragment, computation: () => '' });
  protected readonly contactOpen = signal(false);
  private readonly query = computed(() => normalize(this.search()));
  protected readonly topics = computed(() =>
    topics.filter((item) => normalize(item.title + ' ' + item.summary).includes(this.query())),
  );
  protected readonly questions = computed(() =>
    questions.filter((item) => normalize(item.question + ' ' + item.answer).includes(this.query())),
  );
  protected readonly firstQuestion = questions[0].question;
  protected readonly noResults = computed(() => !this.topics().length && !this.questions().length);

  constructor() {
    afterRenderEffect(() => {
      const fragment = this.fragment();
      if (fragment) this.document.getElementById(fragment)?.focus();
    });
  }

  protected toggleContact(): void {
    this.contactOpen.update((value) => !value);
  }
}
