package br.unit.locus.repository;

import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<Usuario> findByProvedorAuthAndIdProvedor(ProvedorAuth provedorAuth, String idProvedor);

    /** Consulta leve usada a cada requisição autenticada (ContaAtivaFilter). */
    interface EstadoConta {
        Boolean getAtivo();

        Perfil getPerfil();
    }

    @Query("select u.ativo as ativo, u.perfil as perfil from Usuario u where u.id = :id")
    Optional<EstadoConta> findEstadoById(@Param("id") Long id);
}
