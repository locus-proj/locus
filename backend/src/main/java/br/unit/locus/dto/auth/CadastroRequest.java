package br.unit.locus.dto.auth;

import br.unit.locus.model.enums.TipoUsuario;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CadastroRequest(
        @NotBlank(message = "Informe o nome.") @Size(max = 150) String nome,
        @NotBlank(message = "Informe o e-mail.") @Email(message = "E-mail inválido.") @Size(max = 150) String email,
        @Size(max = 20) String telefone,
        @NotNull(message = "Informe o tipo de usuário.") TipoUsuario tipoUsuario,
        @NotBlank(message = "Informe a senha.")
        @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.") String senha,
        @AssertTrue(message = "É preciso aceitar os Termos de Uso e a Política de Privacidade.") boolean aceiteTermos
) { }
