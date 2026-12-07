package br.unit.locus.config;

import br.unit.locus.model.Instituicao;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.Profissional;
import br.unit.locus.model.Servico;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.TipoCusto;
import br.unit.locus.model.enums.TipoUsuario;
import br.unit.locus.model.enums.TipoVinculo;
import br.unit.locus.repository.InstituicaoRepository;
import br.unit.locus.repository.InstituicaoServicoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.ServicoRepository;
import br.unit.locus.repository.UsuarioRepository;
import br.unit.locus.service.AgendaService;
import br.unit.locus.service.AgendaService.Slot;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Dados iniciais para DESENVOLVIMENTO (locus.carga-inicial=true, ligado só no perfil dev).
 * Roda apenas com o banco vazio. Para recriar: docker compose down -v e iniciar a aplicação.
 *
 * Usuários de teste (senha entre parênteses):
 *   admin@locus.dev (Admin@123)        ADMIN
 *   gestor@locus.dev (Gestor@123)      GESTOR da UNIT-PE
 *   ana.souza@locus.dev (Prof@1234)    PROFISSIONAL (Psicoterapia)
 *   paciente@locus.dev (Paciente@123)  USUARIO (aluno)
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "locus.carga-inicial", havingValue = "true")
public class CargaInicialDados implements ApplicationRunner {

    private final InstituicaoRepository instituicaoRepository;
    private final ServicoRepository servicoRepository;
    private final InstituicaoServicoRepository ofertaRepository;
    private final ProfissionalRepository profissionalRepository;
    private final UsuarioRepository usuarioRepository;
    private final AgendaService agendaService;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (instituicaoRepository.count() > 0) {
            log.info("Carga inicial ignorada: o banco já possui dados.");
            return;
        }
        Instituicao unit = new Instituicao();
        unit.setNome("Universidade Tiradentes - UNIT-PE");
        unit.setEndereco("Campus UNIT, Recife - PE");
        unit.setSite("https://pe.unit.br");
        instituicaoRepository.save(unit);

        InstituicaoServico psicoterapia = oferta(unit, servico("Psicoterapia Individual (Adulto)", CategoriaServico.PSICOLOGIA,
                "Atendimento clínico individual para adultos, realizado por estudantes de Psicologia sob supervisão docente."),
                TipoCusto.GRATUITO, null, "Adultos (18+)");
        InstituicaoServico grupo = oferta(unit, servico("Terapia de Grupo", CategoriaServico.PSICOLOGIA,
                "Sessões focadas em dinâmicas interpessoais."), TipoCusto.GRATUITO, null, "Adultos");
        InstituicaoServico infantil = oferta(unit, servico("Psicologia Infantil", CategoriaServico.PSICOLOGIA,
                "Avaliação e acompanhamento lúdico de crianças."), TipoCusto.GRATUITO, null, "Crianças com responsável");
        InstituicaoServico ortopedica = oferta(unit, servico("Reabilitação Ortopédica", CategoriaServico.FISIOTERAPIA,
                "Reabilitação de lesões e disfunções musculoesqueléticas."), TipoCusto.PRECO_SOCIAL, "20.00", "Comunidade externa e interna");
        InstituicaoServico dermato = oferta(unit, servico("Avaliação Dermatológica", CategoriaServico.ESTETICA,
                "Avaliação da pele e orientação de cuidados estéticos."), TipoCusto.PRECO_SOCIAL, "15.00", "Comunidade externa e interna");
        InstituicaoServico limpeza = oferta(unit, servico("Limpeza e Profilaxia", CategoriaServico.ODONTOLOGIA,
                "Limpeza dental e prevenção de cáries e doenças gengivais."), TipoCusto.GRATUITO, null, "Comunidade externa e interna");

        usuario("Administrador Locus", "admin@locus.dev", "Admin@123", Perfil.ADMIN, TipoUsuario.FUNCIONARIO, null);
        usuario("Marina Costa", "gestor@locus.dev", "Gestor@123", Perfil.GESTOR, TipoUsuario.FUNCIONARIO, unit);
        Usuario contaAna = usuario("Ana Souza", "ana.souza@locus.dev", "Prof@1234", Perfil.PROFISSIONAL, TipoUsuario.ALUNO, null);
        usuario("Barbara Silva", "paciente@locus.dev", "Paciente@123", Perfil.USUARIO, TipoUsuario.ALUNO, null);

        Profissional ana = profissional(psicoterapia, "Ana Souza", TipoVinculo.ALUNO_ESTAGIARIO, "Matrícula 2021001", contaAna);
        Profissional rafael = profissional(psicoterapia, "Rafael Lima", TipoVinculo.ALUNO_ESTAGIARIO, "Matrícula 2021002", null);
        Profissional beatriz = profissional(psicoterapia, "Beatriz Nunes", TipoVinculo.ALUNO_ESTAGIARIO, "Matrícula 2021003", null);
        profissional(psicoterapia, "Dra. Clara Ferreira", TipoVinculo.PROFESSOR_SUPERVISOR, "CRP 02/12345", null);
        Profissional marcos = profissional(ortopedica, "Dr. Marcos Vieira", TipoVinculo.PROFESSOR_SUPERVISOR, "CREFITO 1-54321", null);
        Profissional patricia = profissional(dermato, "Dra. Patrícia Rocha", TipoVinculo.PROFESSOR_SUPERVISOR, "Registro 777", null);

        // Vagas para as próximas duas semanas (dias úteis)
        vagas(psicoterapia, ana, LocalTime.of(9, 0), LocalTime.of(9, 0), 60);
        vagas(psicoterapia, rafael, LocalTime.of(10, 30), LocalTime.of(10, 30), 60);
        vagas(psicoterapia, beatriz, LocalTime.of(14, 0), LocalTime.of(14, 0), 60);
        vagas(ortopedica, marcos, LocalTime.of(8, 0), LocalTime.of(10, 0), 60);
        vagas(dermato, patricia, LocalTime.of(13, 0), LocalTime.of(15, 0), 60);
        vagas(grupo, null, LocalTime.of(18, 0), LocalTime.of(18, 0), 90);
        vagas(infantil, null, LocalTime.of(15, 0), LocalTime.of(16, 0), 60);
        vagas(limpeza, null, LocalTime.of(8, 0), LocalTime.of(11, 0), 45);

        log.info("Carga inicial concluída: 1 instituição, 6 serviços, 4 usuários de teste e vagas para 14 dias.");
    }

    private Servico servico(String nome, CategoriaServico categoria, String descricao) {
        Servico s = new Servico();
        s.setNome(nome);
        s.setCategoria(categoria);
        s.setDescricao(descricao);
        return servicoRepository.save(s);
    }

    private InstituicaoServico oferta(Instituicao i, Servico s, TipoCusto custo, String valor, String publico) {
        InstituicaoServico o = new InstituicaoServico();
        o.setInstituicao(i);
        o.setServico(s);
        o.setTipoCusto(custo);
        o.setValor(valor == null ? null : new BigDecimal(valor));
        o.setPublicoAtendido(publico);
        o.setFormaContato("Agendamento pela plataforma Locus");
        return ofertaRepository.save(o);
    }

    private Usuario usuario(String nome, String email, String senha, Perfil perfil, TipoUsuario tipo, Instituicao inst) {
        Usuario u = new Usuario();
        u.setNome(nome);
        u.setEmail(email);
        u.setSenhaHash(passwordEncoder.encode(senha));
        u.setPerfil(perfil);
        u.setTipoUsuario(tipo);
        u.setInstituicao(inst);
        return usuarioRepository.save(u);
    }

    private Profissional profissional(InstituicaoServico o, String nome, TipoVinculo vinculo, String registro, Usuario conta) {
        Profissional p = new Profissional();
        p.setInstituicaoServico(o);
        p.setNome(nome);
        p.setTipoVinculo(vinculo);
        p.setRegistroProfissional(registro);
        p.setUsuario(conta);
        return profissionalRepository.save(p);
    }

    private void vagas(InstituicaoServico o, Profissional p, LocalTime primeira, LocalTime ultima, int duracao) {
        List<Slot> slots = new ArrayList<>();
        LocalDate hoje = LocalDate.now();
        for (int d = 1; d <= 14; d++) {
            LocalDate dia = hoje.plusDays(d);
            if (dia.getDayOfWeek() == DayOfWeek.SATURDAY || dia.getDayOfWeek() == DayOfWeek.SUNDAY) {
                continue;
            }
            for (LocalTime t = primeira; !t.isAfter(ultima); t = t.plusMinutes(duracao)) {
                slots.add(new Slot(dia, t, t.plusMinutes(duracao)));
            }
        }
        agendaService.criarVagas(o, p, slots);
    }
}
