import { HttpClient } from '@angular/common/http';
import { Injectable, signal, computed, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CategoriaServico,
  OfertaDetalheResponse,
  OfertaResumoResponse,
  PaginaResponse,
  TipoCusto,
} from '../../core/api.models';
import { ClinicDetail, ClinicServiceOffering } from './services.model';

const COST: Record<TipoCusto, ClinicDetail['costType']> = {
  GRATUITO: 'GRATUITO',
  PRECO_SOCIAL: 'TARIFA_SOCIAL',
  PAGO: 'PARTICULAR',
};
const ICON: Record<CategoriaServico, ClinicServiceOffering['icon']> = {
  PSICOLOGIA: 'chat',
  FISIOTERAPIA: 'activity',
  ODONTOLOGIA: 'smile',
  ESTETICA: 'heart',
};

/** Converte uma oferta da API (serviço numa instituição) no formato de card/ficha das telas. */
function toClinic(o: OfertaResumoResponse | OfertaDetalheResponse): ClinicDetail {
  const detail = 'formaContato' in o ? o : undefined;
  const institution = typeof o.instituicao === 'string' ? o.instituicao : o.instituicao.nome;
  const address = typeof o.instituicao === 'string' ? institution : o.instituicao.endereco;
  const price = o.valor ? `R$ ${Number(o.valor).toFixed(2).replace('.', ',')}` : undefined;
  return {
    id: String(o.id),
    name: o.nome,
    category: o.categoria,
    rating: 0,
    reviewCount: 0,
    location: institution,
    address,
    campus: address,
    distanceKm: 0,
    costType: COST[o.tipoCusto],
    priceEstimate: price,
    tags: [o.publicoAtendido, institution].filter((t): t is string => !!t),
    about: detail?.descricao ?? `${o.nome} oferecido por ${institution}.`,
    servicesOffered: [
      {
        id: String(o.id),
        name: o.nome,
        description: o.publicoAtendido ?? 'Atendimento supervisionado.',
        icon: ICON[o.categoria],
      },
    ],
    accessRequirements: [
      o.publicoAtendido ? `Público atendido: ${o.publicoAtendido}.` : '',
      detail?.formaContato ? `Contato: ${detail.formaContato}.` : '',
      'Agendamento obrigatório pelo Locus.',
    ].filter(Boolean),
  };
}

function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
}

export interface ServiceFilterCriteria {
  searchTerm: string;
  location: string;
  costTypes: ('GRATUITO' | 'TARIFA_SOCIAL' | 'PARTICULAR')[];
  serviceTypes: string[]; // e.g. 'PSICOTERAPIA', 'ODONTOLOGIA', 'FISIOTERAPIA'
  maxDistanceKm: number;
  sortBy: 'relevance' | 'rating' | 'distance';
}

@Injectable({
  providedIn: 'root',
})
export class ServicesService {
  private readonly http = inject(HttpClient);
  private readonly clinicsData = signal<ClinicDetail[]>([]);
  private readonly details = signal<Record<string, ClinicDetail>>({});
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    void this.loadClinics();
  }

  /** Carrega o catálogo público (GET /servicos). Filtros e ordenação são aplicados localmente. */
  async loadClinics(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const page = await firstValueFrom(
        this.http.get<PaginaResponse<OfertaResumoResponse>>(`${environment.apiUrl}/servicos`, {
          params: { size: 200 },
        }),
      );
      this.clinicsData.set(page.conteudo.filter((o) => o.ativo).map(toClinic));
    } catch {
      this.error.set('Não foi possível carregar os serviços. Tente novamente mais tarde.');
    } finally {
      this.loading.set(false);
    }
  }

  /** Carrega a ficha completa de um serviço (GET /servicos/{id}). */
  async loadClinic(id: string): Promise<void> {
    if (this.details()[id]) return;
    try {
      const o = await firstValueFrom(
        this.http.get<OfertaDetalheResponse>(`${environment.apiUrl}/servicos/${id}`),
      );
      this.details.update((d) => ({ ...d, [id]: toClinic(o) }));
    } catch {
      /* ficha inexistente: a página mostra o estado de "não encontrado" */
    }
  }

  readonly filters = signal<ServiceFilterCriteria>({
    searchTerm: '',
    location: '',
    costTypes: [],
    serviceTypes: [],
    maxDistanceKm: 50,
    sortBy: 'relevance',
  });

  readonly filteredClinics = computed(() => {
    const list = this.clinicsData();
    const criteria = this.filters();
    const term = normalizeSearch(criteria.searchTerm);
    const location = normalizeSearch(criteria.location);

    return list
      .filter((clinic) => {
        const locations = [clinic.location, clinic.address ?? '', clinic.campus].map(normalizeSearch);
        if (location && !locations.some((value) => value.includes(location))) return false;

        if (term) {
          const descriptions = [clinic.name, clinic.category, ...clinic.tags, ...clinic.servicesOffered.map((service) => service.name)];
          if (!locations.some((value) => value.includes(term)) &&
              !descriptions.some((value) => normalizeSearch(value).includes(term))) return false;
        }

        // Custo
        if (criteria.costTypes.length > 0) {
          if (!criteria.costTypes.includes(clinic.costType)) {
            return false;
          }
        }

        // Tipo de serviço
        if (criteria.serviceTypes.length > 0) {
          const matchesType = criteria.serviceTypes.some((type) => {
            const normalized = normalizeSearch(type);
            return normalizeSearch(clinic.category) === normalized ||
              clinic.servicesOffered.some((service) => normalizeSearch(service.name).includes(normalized));
          });
          if (!matchesType) return false;
        }

        // Distância
        if (clinic.distanceKm > criteria.maxDistanceKm) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (criteria.sortBy === 'rating') {
          return b.rating - a.rating;
        }
        if (criteria.sortBy === 'distance') {
          return a.distanceKm - b.distanceKm;
        }
        return 0; // relevance (ordem padrão do Figma)
      });
  });

  setSearchTerm(term: string): void {
    this.filters.update((f) => ({ ...f, searchTerm: term }));
  }

  setSearchQuery(searchTerm: string, location: string): void {
    this.filters.update((filters) => ({ ...filters, searchTerm, location }));
  }

  setCostTypes(types: ('GRATUITO' | 'TARIFA_SOCIAL' | 'PARTICULAR')[]): void {
    this.filters.update((f) => ({ ...f, costTypes: types }));
  }

  setServiceTypes(types: string[]): void {
    this.filters.update((f) => ({ ...f, serviceTypes: types }));
  }

  setMaxDistance(km: number): void {
    this.filters.update((f) => ({ ...f, maxDistanceKm: km }));
  }

  setSortBy(sortBy: 'relevance' | 'rating' | 'distance'): void {
    this.filters.update((f) => ({ ...f, sortBy }));
  }

  resetFilters(): void {
    this.filters.set({
      searchTerm: '',
      location: '',
      costTypes: [],
      serviceTypes: [],
      maxDistanceKm: 50,
      sortBy: 'relevance',
    });
  }

  getClinicById(id: string): ClinicDetail | undefined {
    return this.details()[id] ?? this.clinicsData().find((c) => c.id === id);
  }
}
