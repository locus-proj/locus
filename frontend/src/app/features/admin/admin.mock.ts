import { CatalogItem, Category, Cost, Professional, Review, Slot } from './admin.model';

export const reviews: Review[] = [
  {
    id: 1,
    title: 'Novo horário de triagem aos sábados',
    clinic: 'Clínica de Psicologia',
    kind: 'Correção de dados',
    date: '26 Set, 14:10',
    owner: 'Prof. Ricardo Alves',
    status: 'PENDENTE',
    changes: [
      {
        field: 'Horário',
        published: 'Seg a Sex, 8h–18h',
        proposed: 'Seg a Sex, 8h–18h; Sáb, 8h–12h',
      },
      {
        field: 'Público atendido',
        published: 'Adultos',
        proposed: 'Adultos e adolescentes a partir de 14 anos',
      },
    ],
  },
  {
    id: 2,
    title: 'Fisioterapia pélvica',
    clinic: 'Clínica de Fisioterapia',
    kind: 'Novo serviço',
    date: '25 Set, 09:42',
    owner: 'Profa. Helena Rocha',
    status: 'PENDENTE',
    changes: [{ field: 'Serviço', published: '—', proposed: 'Fisioterapia pélvica' }],
  },
  {
    id: 3,
    title: 'Mudança na faixa de custo da limpeza',
    clinic: 'Clínica de Odontologia',
    kind: 'Correção de dados',
    date: '24 Set, 16:05',
    owner: 'Prof. Caio Menezes',
    status: 'PENDENTE',
    changes: [{ field: 'Faixa de custo', published: 'Gratuito', proposed: 'Preço social' }],
  },
  {
    id: 4,
    title: 'Descrição da drenagem linfática',
    clinic: 'Clínica de Estética e Cosmética',
    kind: 'Correção de dados',
    date: '22 Set, 11:30',
    owner: 'Profa. Lívia Prado',
    status: 'AJUSTES',
    changes: [
      {
        field: 'Descrição',
        published: 'Sessão de drenagem manual.',
        proposed: 'Sessão de drenagem manual com duração de 60 min.',
      },
    ],
    message: 'Incluir as contraindicações nas observações antes da publicação.',
  },
  {
    id: 5,
    title: 'Telefone da recepção',
    clinic: 'Clínica de Fisioterapia',
    kind: 'Forma de contato',
    date: '20 Set, 10:12',
    owner: 'Secretaria FIS',
    status: 'APROVADO',
    changes: [
      { field: 'Forma de contato', published: '(79) 3218-2100', proposed: '(79) 3218-2145' },
    ],
  },
];

export const clinics: Record<Category, string> = {
  Psicologia: 'Clínica de Psicologia',
  Fisioterapia: 'Clínica de Fisioterapia',
  Odontologia: 'Clínica de Odontologia',
  'Estética/Cosmética': 'Clínica de Estética e Cosmética',
};
export const categories = Object.keys(clinics) as Category[];
export const costs: Cost[] = ['Gratuito', 'Preço social', 'Pago'];

function service(
  id: number,
  name: string,
  category: Category,
  cost: Cost,
  price: number | null,
  audience: string,
  description: string,
  visible = true,
): CatalogItem {
  return {
    id,
    name,
    category,
    cost,
    price,
    audience,
    description,
    visible,
    campus: 'Farolândia',
    clinic: clinics[category],
  };
}

export const catalog = [
  service(
    1,
    'Psicoterapia individual',
    'Psicologia',
    'Preço social',
    10,
    'Adultos',
    'Sessões individuais supervisionadas.',
  ),
  service(
    2,
    'Triagem psicológica',
    'Psicologia',
    'Gratuito',
    null,
    'Todas as idades',
    'Avaliação inicial para encaminhamento.',
  ),
  service(
    3,
    'Avaliação fisioterapêutica',
    'Fisioterapia',
    'Preço social',
    15,
    'Adultos',
    'Avaliação das necessidades de reabilitação.',
  ),
  service(
    4,
    'Reabilitação ortopédica',
    'Fisioterapia',
    'Preço social',
    15,
    'Adultos e idosos',
    'Atendimento voltado à recuperação funcional.',
  ),
  service(
    5,
    'Limpeza e profilaxia',
    'Odontologia',
    'Gratuito',
    null,
    'Todas as idades',
    'Limpeza e orientação de higiene bucal.',
  ),
  service(
    6,
    'Restauração',
    'Odontologia',
    'Pago',
    60,
    'Adultos',
    'Restauração dentária conforme avaliação.',
    false,
  ),
  service(
    7,
    'Drenagem linfática',
    'Estética/Cosmética',
    'Pago',
    40,
    'Adultos',
    'Sessão de drenagem manual.',
  ),
];

export const professionals: Professional[] = [
  {
    id: 1,
    name: 'Ana Beatriz Lima',
    title: 'Profa.',
    clinic: clinics.Psicologia,
    specialties: ['Psicoterapia individual', 'Triagem psicológica'],
  },
  {
    id: 2,
    name: 'Ricardo Alves',
    title: 'Prof.',
    clinic: clinics.Psicologia,
    specialties: ['Triagem psicológica'],
  },
  {
    id: 3,
    name: 'Helena Rocha',
    title: 'Profa.',
    clinic: clinics.Fisioterapia,
    specialties: ['Avaliação fisioterapêutica', 'Reabilitação ortopédica'],
  },
  {
    id: 4,
    name: 'Caio Menezes',
    title: 'Prof.',
    clinic: clinics.Odontologia,
    specialties: ['Limpeza e profilaxia'],
  },
  {
    id: 5,
    name: 'Lívia Prado',
    title: 'Profa.',
    clinic: clinics['Estética/Cosmética'],
    specialties: ['Drenagem linfática'],
  },
];

export const slots: Slot[] = [
  {
    id: 1,
    professionalId: 1,
    date: '2026-10-05',
    start: '08:00',
    end: '08:50',
    specialty: professionals[0].specialties[0],
  },
  {
    id: 2,
    professionalId: 1,
    date: '2026-10-05',
    start: '09:00',
    end: '09:50',
    specialty: professionals[0].specialties[0],
  },
  {
    id: 3,
    professionalId: 1,
    date: '2026-10-06',
    start: '14:00',
    end: '14:40',
    specialty: professionals[0].specialties[1],
  },
  {
    id: 4,
    professionalId: 1,
    date: '2026-10-08',
    start: '10:00',
    end: '10:50',
    specialty: professionals[0].specialties[0],
  },
  {
    id: 5,
    professionalId: 3,
    date: '2026-10-05',
    start: '09:00',
    end: '09:45',
    specialty: professionals[2].specialties[0],
  },
  {
    id: 6,
    professionalId: 3,
    date: '2026-10-07',
    start: '14:00',
    end: '14:45',
    specialty: professionals[2].specialties[1],
  },
  {
    id: 7,
    professionalId: 4,
    date: '2026-10-08',
    start: '10:00',
    end: '10:50',
    specialty: professionals[3].specialties[0],
  },
  {
    id: 8,
    professionalId: 5,
    date: '2026-10-09',
    start: '08:00',
    end: '08:50',
    specialty: professionals[4].specialties[0],
  },
];
