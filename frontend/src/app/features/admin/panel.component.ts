import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AgendamentoResponse,
  PaginaResponse,
  StatusAgendamento,
  apiErrorMessage,
} from '../../core/api.models';

const STATUS_LABEL: Record<StatusAgendamento, string> = {
  PENDENTE: 'Pendente',
  CONFIRMADO: 'Confirmado',
  RECUSADO: 'Recusado',
  CANCELADO: 'Cancelado',
  COMPARECEU: 'Compareceu',
  NAO_COMPARECEU: 'Faltou',
};

const TIPO_LABEL: Record<string, string> = {
  COMUNIDADE: 'Comunidade',
  ALUNO: 'Aluno',
  FUNCIONARIO: 'Funcionário',
};

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Painel de agendamentos recebidos (RF07, CDU07 e CDU08), ligado à API. */
@Component({
  selector: 'app-admin-panel',
  template: `
    <section class="panel" aria-labelledby="panel-title">
      <header>
        <h1 id="panel-title">Painel de agendamentos</h1>
        <p>Pedidos recebidos pela clínica. Confirme, recuse ou registre o comparecimento.</p>
      </header>

      <form class="filters" (submit)="$event.preventDefault(); load()">
        <label>
          De
          <input type="date" [value]="from()" (change)="from.set($any($event.target).value)" />
        </label>
        <label>
          Até
          <input type="date" [value]="to()" (change)="to.set($any($event.target).value)" />
        </label>
        <label>
          Status
          <select [value]="status()" (change)="status.set($any($event.target).value)">
            <option value="">Todos</option>
            @for (s of statusOptions; track s) {
              <option [value]="s">{{ label(s) }}</option>
            }
          </select>
        </label>
        <button type="submit" class="btn btn--primary">Filtrar</button>
      </form>

      @if (message()) {
        <p class="msg" [class.msg--error]="isError()" role="status">{{ message() }}</p>
      }

      @if (loading()) {
        <p class="empty">Carregando…</p>
      } @else if (items().length === 0) {
        <p class="empty">Nenhum agendamento no período selecionado.</p>
      } @else {
        <ul class="list">
          @for (a of items(); track a.id) {
            <li class="card">
              <div class="card__head">
                <div>
                  <strong>{{ formatDate(a.data) }} · {{ a.horaInicio.slice(0, 5) }}–{{ a.horaFim.slice(0, 5) }}</strong>
                  <span class="service">{{ a.servico }}</span>
                </div>
                <span class="status status--{{ a.status.toLowerCase() }}">{{ label(a.status) }}</span>
              </div>
              <dl>
                <div><dt>Paciente</dt><dd>{{ a.paciente }} ({{ tipo(a.tipoPaciente) }})</dd></div>
                <div><dt>Contato</dt><dd>{{ a.telefonePaciente || a.emailPaciente }}</dd></div>
                <div><dt>Profissional</dt><dd>{{ a.profissional || 'A definir' }}</dd></div>
                @if (a.observacoes) {
                  <div><dt>Observações</dt><dd>{{ a.observacoes }}</dd></div>
                }
                @if (a.motivo) {
                  <div><dt>Motivo</dt><dd>{{ a.motivo }}</dd></div>
                }
              </dl>

              @if (rejecting() === a.id) {
                <form class="reject" (submit)="$event.preventDefault(); reject(a)">
                  <label>
                    Motivo da recusa
                    <input
                      type="text"
                      required
                      maxlength="1000"
                      [value]="reason()"
                      (input)="reason.set($any($event.target).value)"
                    />
                  </label>
                  <button type="submit" class="btn btn--danger" [disabled]="busy() || !reason().trim()">Recusar</button>
                  <button type="button" class="btn" (click)="rejecting.set(null)">Voltar</button>
                </form>
              } @else {
                <div class="actions">
                  @if (a.status === 'PENDENTE') {
                    <button type="button" class="btn btn--primary" [disabled]="busy()" (click)="confirm(a)">
                      Confirmar
                    </button>
                    <button type="button" class="btn" [disabled]="busy()" (click)="startReject(a)">Recusar</button>
                  }
                  @if (a.status === 'CONFIRMADO') {
                    <button type="button" class="btn btn--primary" [disabled]="busy()" (click)="attendance(a, true)">
                      Marcar comparecimento
                    </button>
                    <button type="button" class="btn" [disabled]="busy()" (click)="attendance(a, false)">
                      Marcar falta
                    </button>
                  }
                </div>
              }
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .panel header h1 { margin: 0 0 6px; font-size: 1.75rem; }
    .panel header p { margin: 0 0 20px; color: var(--color-subtitle-grey); }
    .filters {
      display: flex; flex-wrap: wrap; gap: 12px; align-items: end;
      background: var(--color-bg-tertiary); border: 1px solid var(--color-border-subtle);
      border-radius: 12px; padding: 16px; margin-bottom: 16px;
    }
    label { display: grid; gap: 6px; font-size: 0.8125rem; color: var(--color-subtitle-grey); }
    input, select {
      background: #1b1d1a; color: var(--color-main-white); border: 1px solid var(--color-border-subtle);
      border-radius: 8px; padding: 8px 10px; font: inherit;
    }
    .btn {
      border: 1px solid var(--color-border-subtle); background: transparent; color: var(--color-main-white);
      border-radius: 8px; padding: 9px 14px; font: inherit; font-weight: 600; cursor: pointer;
    }
    .btn:disabled { opacity: 0.5; cursor: default; }
    .btn--primary { background: var(--color-main-green); border-color: var(--color-main-green); color: #10130f; }
    .btn--danger { background: #c0392b; border-color: #c0392b; }
    .msg { padding: 10px 14px; border-radius: 8px; background: #1f2b1f; color: var(--color-main-green); }
    .msg--error { background: #2b1f1f; color: #ff8a80; }
    .empty { color: var(--color-subtitle-grey); padding: 24px 0; }
    .list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
    .card {
      background: var(--color-bg-tertiary); border: 1px solid var(--color-border-subtle);
      border-radius: 12px; padding: 16px;
    }
    .card__head { display: flex; justify-content: space-between; gap: 12px; align-items: start; }
    .card__head strong { display: block; font-size: 1.05rem; }
    .service { color: var(--color-subtitle-grey); font-size: 0.875rem; }
    .status { font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: #2a2d29; white-space: nowrap; }
    .status--pendente { background: #3a3219; color: #ffd166; }
    .status--confirmado, .status--compareceu { background: #1f2b1f; color: var(--color-main-green); }
    .status--recusado, .status--cancelado, .status--nao_compareceu { background: #2b1f1f; color: #ff8a80; }
    dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px 16px; margin: 14px 0; }
    dt { font-size: 0.75rem; color: var(--color-subtitle-grey); }
    dd { margin: 2px 0 0; }
    .actions, .reject { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; }
    .reject label { flex: 1; min-width: 200px; }
  `,
})
export class PanelComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/agendamentos`;

  protected readonly statusOptions = Object.keys(STATUS_LABEL) as StatusAgendamento[];
  protected readonly from = signal(isoDate(new Date()));
  protected readonly to = signal(isoDate(new Date(Date.now() + 30 * 86_400_000)));
  protected readonly status = signal<StatusAgendamento | ''>('');
  protected readonly items = signal<AgendamentoResponse[]>([]);
  protected readonly loading = signal(false);
  protected readonly busy = signal(false);
  protected readonly message = signal('');
  protected readonly isError = signal(false);
  protected readonly rejecting = signal<number | null>(null);
  protected readonly reason = signal('');

  ngOnInit(): void {
    void this.load();
  }

  protected label(s: StatusAgendamento): string {
    return STATUS_LABEL[s] ?? s;
  }

  protected tipo(t: string | null | undefined): string {
    return (t && TIPO_LABEL[t]) || '—';
  }

  protected formatDate(d: string): string {
    const [y, m, day] = d.split('-');
    return `${day}/${m}/${y}`;
  }

  async load(): Promise<void> {
    this.loading.set(true);
    let params = new HttpParams().set('de', this.from()).set('ate', this.to()).set('size', 200);
    if (this.status()) params = params.set('status', this.status());
    try {
      const page = await firstValueFrom(
        this.http.get<PaginaResponse<AgendamentoResponse>>(`${this.api}/painel`, { params }),
      );
      this.items.set(page.conteudo);
    } catch (e) {
      this.items.set([]);
      this.show(apiErrorMessage(e, 'Não foi possível carregar os agendamentos.'), true);
    } finally {
      this.loading.set(false);
    }
  }

  protected confirm(a: AgendamentoResponse): Promise<void> {
    return this.act(this.http.patch<AgendamentoResponse>(`${this.api}/${a.id}/confirmar`, {}), 'Agendamento confirmado.');
  }

  protected startReject(a: AgendamentoResponse): void {
    this.reason.set('');
    this.rejecting.set(a.id);
  }

  protected reject(a: AgendamentoResponse): Promise<void> {
    return this.act(
      this.http.patch<AgendamentoResponse>(`${this.api}/${a.id}/recusar`, { motivo: this.reason().trim() }),
      'Agendamento recusado e vaga liberada.',
    );
  }

  protected attendance(a: AgendamentoResponse, compareceu: boolean): Promise<void> {
    return this.act(
      this.http.patch<AgendamentoResponse>(`${this.api}/${a.id}/comparecimento`, { compareceu }),
      compareceu ? 'Comparecimento registrado.' : 'Falta registrada.',
    );
  }

  private async act(req: ReturnType<HttpClient['patch']>, ok: string): Promise<void> {
    this.busy.set(true);
    try {
      const updated = (await firstValueFrom(req)) as AgendamentoResponse;
      this.items.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      this.rejecting.set(null);
      this.show(ok, false);
    } catch (e) {
      this.show(apiErrorMessage(e), true);
    } finally {
      this.busy.set(false);
    }
  }

  private show(text: string, error: boolean): void {
    this.message.set(text);
    this.isError.set(error);
  }

}
