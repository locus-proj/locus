import { ClinicDetail } from './services.model';

export const MOCK_CLINICS: ClinicDetail[] = [
  {
    id: 'nucleo-psicologia',
    name: 'Núcleo de Psicologia Aplicada',
    category: 'PSICOLOGIA',
    rating: 4.7,
    reviewCount: 210,
    location: 'Sala 8, Bloco 1',
    address: 'Campus UNIT, Recife - PE',
    campus: 'Campus UNIT, Recife - PE',
    distanceKm: 2.5,
    costType: 'GRATUITO',
    tags: ['Orientação Profissional', 'Grupos', 'Gestalt'],
    about:
      'O Núcleo de Psicologia da UNIT oferece atendimento psicológico à comunidade externa, realizado por estudantes do curso de Psicologia sob supervisão direta de docentes. As sessões fazem parte da formação prática dos alunos e seguem sigilo profissional conforme o Código de Ética.',
    servicesOffered: [
      {
        id: 'psicoterapia-ind',
        name: 'Psicoterapia Individual',
        description: 'Atendimento clínico para adultos e adolescentes.',
        icon: 'chat',
      },
      {
        id: 'terapia-grupo',
        name: 'Terapia de Grupo',
        description: 'Sessões focadas em dinâmicas interpessoais.',
        icon: 'users',
      },
      {
        id: 'psicologia-infantil',
        name: 'Psicologia Infantil',
        description: 'Avaliação e acompanhamento lúdico.',
        icon: 'smile',
      },
    ],
    accessRequirements: [
      'Ter 18 anos ou mais (ou responsável legal presente, para menores).',
      'Passar por triagem inicial (agendamento obrigatório).',
      'Documento de identidade e comprovante de residência.',
    ],
  },
  {
    id: 'laboratorio-fisioterapia',
    name: 'Laboratório de Fisioterapia',
    category: 'FISIOTERAPIA',
    rating: 4.9,
    reviewCount: 89,
    location: 'Sala 35, Bloco 3',
    address: 'Campus UNIT, Recife - PE',
    campus: 'Campus UNIT, Recife - PE',
    distanceKm: 3.8,
    costType: 'TARIFA_SOCIAL',
    tags: ['Psicanálise', 'Casais', 'Plantão'],
    about:
      'O Laboratório de Fisioterapia da UNIT oferece reabilitação física e prevenção funcional nas áreas de ortopedia, neurologia, saúde da mulher e fisioterapia respiratória, sempre com supervisão do corpo docente.',
    servicesOffered: [
      {
        id: 'fisio-ortopedica',
        name: 'Reabilitação Ortopédica',
        description: 'Recuperação de lesões musculares e articulares.',
        icon: 'activity',
      },
      {
        id: 'fisio-respiratoria',
        name: 'Fisioterapia Respiratória',
        description: 'Melhora da capacidade ventilatória e recuperação pulmonar.',
        icon: 'heart',
      },
    ],
    accessRequirements: [
      'Encaminhamento médico ou fisioterapêutico prévio.',
      'Documento oficial com foto e cartão do SUS ou convênio.',
      'Comprovante de residência atualizado.',
    ],
  },
  {
    id: 'clinica-odontologia',
    name: 'Clínica-Escola de Odontologia',
    category: 'ODONTOLOGIA',
    rating: 4.7,
    reviewCount: 210,
    location: 'Sala 14, Bloco 2',
    address: 'Campus UNIT, Recife - PE',
    campus: 'Campus UNIT, Recife - PE',
    distanceKm: 1.2,
    costType: 'GRATUITO',
    tags: ['Orientação Profissional', 'Grupos', 'Gestalt'],
    about:
      'A Clínica-Escola de Odontologia presta assistência preventiva e curativa com foco em saúde bucal integrada, realizando restaurações, profilaxia, endodontia, periodontia e cirurgias ambulatoriais menores.',
    servicesOffered: [
      {
        id: 'odonto-clinica',
        name: 'Clínica Odontológica Integrada',
        description: 'Diagnóstico, restaurações e limpeza preventiva.',
        icon: 'smile',
      },
      {
        id: 'odonto-cirurgia',
        name: 'Cirurgia Ambulatorial Menor',
        description: 'Procedimentos e extrações simples com anestesia local.',
        icon: 'activity',
      },
    ],
    accessRequirements: [
      'Comparecer à triagem odontológica inicial com agendamento.',
      'Documento oficial de identificação com foto.',
      'Menores devem estar acompanhados de pais ou responsáveis.',
    ],
  },
  {
    id: 'centro-estetica',
    name: 'Clínica-Escola de Estética',
    category: 'ESTETICA',
    rating: 4.8,
    reviewCount: 114,
    location: 'Sala 5, Bloco 1',
    address: 'Campus UNIT, Recife - PE',
    campus: 'Campus UNIT, Recife - PE',
    distanceKm: 5.0,
    costType: 'TARIFA_SOCIAL',
    tags: ['Limpeza de Pele', 'Drenagem', 'Revitalização'],
    about:
      'Espaço voltado a cuidados faciais e corporais humanizados sob supervisão acadêmica, utilizando tecnologias de ponta em estética e cosmética.',
    servicesOffered: [
      {
        id: 'estetica-facial',
        name: 'Limpeza de Pele Profunda',
        description: 'Higienização e revitalização dérmica completa.',
        icon: 'smile',
      },
      {
        id: 'estetica-corporal',
        name: 'Drenagem Linfática Manual',
        description: 'Terapia para desintoxicação e retenção de líquidos.',
        icon: 'heart',
      },
    ],
    accessRequirements: [
      'Agendamento de avaliação prévia de pele.',
      'Documento de identificação com foto.',
    ],
  },
  {
    id: 'ambulatorio-medico',
    name: 'Ambulatório de Especialidades Médicas',
    category: 'MEDICINA',
    rating: 4.6,
    reviewCount: 78,
    location: 'Bloco de Saúde, Térreo',
    address: 'Campus UNIT, Recife - PE',
    campus: 'Campus UNIT, Recife - PE',
    distanceKm: 8.4,
    costType: 'PARTICULAR',
    tags: ['Clínica Geral', 'Pediatria', 'Cardiologia'],
    about:
      'Consultas ambulatoriais em diversas especialidades com preço social acessível, conduzidas por médicos preceptores e residentes da instituição.',
    servicesOffered: [
      {
        id: 'med-geral',
        name: 'Consulta em Clínica Geral',
        description: 'Acompanhamento de rotina e prevenção primária.',
        icon: 'activity',
      },
    ],
    accessRequirements: [
      'Documento oficial de identificação.',
      'Histórico médico e exames anteriores relevantes.',
    ],
  },
];
