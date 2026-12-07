package br.unit.locus.service;

import br.unit.locus.dto.agendamento.SolicitarAgendamentoRequest;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.AgendamentoMapper;
import br.unit.locus.model.*;
import br.unit.locus.model.enums.StatusAgendamento;
import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.repository.AgendamentoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.ServicoHorarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Testes unitários com Mockito: os repositórios são simulados, sem banco de dados. */
@ExtendWith(MockitoExtension.class)
class AgendamentoServiceTest {

    @Mock AgendamentoRepository agendamentoRepository;
    @Mock ServicoHorarioRepository vagaRepository;
    @Mock ProfissionalRepository profissionalRepository;
    @Mock AgendamentoMapper mapper;
    @Mock AcessoService acesso;
    @Mock ApplicationEventPublisher eventos;
    @InjectMocks AgendamentoService service;

    private Usuario paciente;

    @BeforeEach
    void setUp() {
        paciente = new Usuario();
        paciente.setId(10L);
        paciente.setNome("Paciente");
        paciente.setEmail("p@locus.dev");
    }

    private ServicoHorario vaga(StatusHorario status, LocalDate data) {
        Servico servico = new Servico();
        servico.setNome("Psicoterapia");
        Instituicao instituicao = new Instituicao();
        instituicao.setId(1L);
        InstituicaoServico oferta = new InstituicaoServico();
        oferta.setId(5L);
        oferta.setServico(servico);
        oferta.setInstituicao(instituicao);
        HorarioDisponivel horario = new HorarioDisponivel();
        horario.setData(data);
        horario.setHoraInicio(LocalTime.of(9, 0));
        horario.setHoraFim(LocalTime.of(10, 0));
        ServicoHorario vaga = new ServicoHorario();
        vaga.setId(100L);
        vaga.setInstituicaoServico(oferta);
        vaga.setHorario(horario);
        vaga.setStatus(status);
        return vaga;
    }

    @Test
    @DisplayName("Solicitar: reserva a vaga e cria o agendamento PENDENTE")
    void solicitarReservaVaga() {
        ServicoHorario vaga = vaga(StatusHorario.LIBERADO, LocalDate.now().plusDays(3));
        when(acesso.usuarioLogado()).thenReturn(paciente);
        when(vagaRepository.findComDetalhesById(100L)).thenReturn(Optional.of(vaga));
        when(agendamentoRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        service.solicitar(new SolicitarAgendamentoRequest(100L, "obs"));

        assertThat(vaga.getStatus()).isEqualTo(StatusHorario.RESERVADO);
        verify(vagaRepository).saveAndFlush(vaga);
        verify(agendamentoRepository).save(argThat(a ->
                a.getStatus() == StatusAgendamento.PENDENTE && a.getUsuario() == paciente));
    }

    @Test
    @DisplayName("Solicitar: vaga já reservada é recusada (CDU04, fluxo 7.1)")
    void solicitarVagaOcupada() {
        when(acesso.usuarioLogado()).thenReturn(paciente);
        when(vagaRepository.findComDetalhesById(100L))
                .thenReturn(Optional.of(vaga(StatusHorario.RESERVADO, LocalDate.now().plusDays(3))));

        assertThatThrownBy(() -> service.solicitar(new SolicitarAgendamentoRequest(100L, null)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("não está mais disponível");
        verify(agendamentoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Solicitar: horário que já passou é recusado")
    void solicitarHorarioPassado() {
        when(acesso.usuarioLogado()).thenReturn(paciente);
        when(vagaRepository.findComDetalhesById(100L))
                .thenReturn(Optional.of(vaga(StatusHorario.LIBERADO, LocalDate.now().minusDays(1))));

        assertThatThrownBy(() -> service.solicitar(new SolicitarAgendamentoRequest(100L, null)))
                .isInstanceOf(RegraNegocioException.class);
    }

    @Test
    @DisplayName("Cancelar: consulta passada não pode ser cancelada (RN10.1)")
    void cancelarPassado() {
        Agendamento agendamento = new Agendamento();
        agendamento.setId(1L);
        agendamento.setUsuario(paciente);
        agendamento.setStatus(StatusAgendamento.CONFIRMADO);
        agendamento.setServicoHorario(vaga(StatusHorario.RESERVADO, LocalDate.now().minusDays(2)));
        when(agendamentoRepository.findComDetalhesById(1L)).thenReturn(Optional.of(agendamento));
        when(acesso.usuarioLogado()).thenReturn(paciente);

        assertThatThrownBy(() -> service.cancelar(1L, null))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("passados");
        assertThat(agendamento.getStatus()).isEqualTo(StatusAgendamento.CONFIRMADO);
    }

    @Test
    @DisplayName("Cancelar: libera a vaga e marca CANCELADO")
    void cancelarFuturo() {
        Agendamento agendamento = new Agendamento();
        agendamento.setId(1L);
        agendamento.setUsuario(paciente);
        agendamento.setStatus(StatusAgendamento.PENDENTE);
        agendamento.setServicoHorario(vaga(StatusHorario.RESERVADO, LocalDate.now().plusDays(2)));
        when(agendamentoRepository.findComDetalhesById(1L)).thenReturn(Optional.of(agendamento));
        when(acesso.usuarioLogado()).thenReturn(paciente);

        service.cancelar(1L, "imprevisto");

        assertThat(agendamento.getStatus()).isEqualTo(StatusAgendamento.CANCELADO);
        assertThat(agendamento.getServicoHorario().getStatus()).isEqualTo(StatusHorario.LIBERADO);
        assertThat(agendamento.getMotivo()).isEqualTo("imprevisto");
    }
}
