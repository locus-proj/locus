package br.unit.locus.controller;

import br.unit.locus.dto.auth.CadastroRequest;
import br.unit.locus.dto.auth.EsqueciSenhaRequest;
import br.unit.locus.dto.auth.LoginRequest;
import br.unit.locus.dto.auth.LoginSocialRequest;
import br.unit.locus.dto.auth.ProvedoresResponse;
import br.unit.locus.dto.auth.RedefinirSenhaRequest;
import br.unit.locus.dto.auth.TokenResponse;
import br.unit.locus.dto.usuario.UsuarioResponse;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.security.DominiosInstitucionais;
import br.unit.locus.security.VerificadorTokenSocial;
import br.unit.locus.service.AuthService;
import br.unit.locus.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação", description = "Cadastro, login (e-mail, Google, Microsoft, institucional) e recuperação de senha")
public class AuthController {

    private final AuthService authService;
    private final UsuarioService usuarioService;
    private final VerificadorTokenSocial verificadorSocial;
    private final DominiosInstitucionais dominios;

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um usuário com e-mail e senha e já devolve o token (login automático)")
    public TokenResponse cadastrar(@Valid @RequestBody CadastroRequest req) {
        return authService.cadastrar(req);
    }

    @PostMapping("/login")
    @Operation(summary = "Login com e-mail e senha")
    public TokenResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/google")
    @Operation(summary = "Login com Google: envie o ID token obtido pelo Angular/Flutter")
    public TokenResponse google(@Valid @RequestBody LoginSocialRequest req) {
        return authService.loginSocial(verificadorSocial.verificarGoogle(req.idToken()), req.aceiteTermos());
    }

    @PostMapping("/microsoft")
    @Operation(summary = "Login com Microsoft: envie o ID token obtido pelo Angular/Flutter")
    public TokenResponse microsoft(@Valid @RequestBody LoginSocialRequest req) {
        return authService.loginSocial(verificadorSocial.verificarMicrosoft(req.idToken()), req.aceiteTermos());
    }

    @PostMapping("/institucional")
    @Operation(summary = "Login com a conta institucional (ex.: @souunit.com.br, Microsoft 365 da UNIT): envie o ID token")
    public TokenResponse institucional(@Valid @RequestBody LoginSocialRequest req) {
        return authService.loginSocial(verificadorSocial.verificarInstitucional(req.idToken()), req.aceiteTermos());
    }

    @GetMapping("/provedores")
    @Operation(summary = "Quais botões de login exibir e com quais Client IDs (usado pelo Angular e pelo Flutter)")
    public ProvedoresResponse provedores() {
        String clientMs = verificadorSocial.microsoftClientId();
        boolean institucionalMs = verificadorSocial.provedorInstitucional() == ProvedorAuth.MICROSOFT;
        String dominio = dominios.lista().isEmpty() ? "organizations" : dominios.lista().getFirst();
        return new ProvedoresResponse(
                new ProvedoresResponse.Google(verificadorSocial.googleHabilitado(), verificadorSocial.googleClientIds()),
                new ProvedoresResponse.Microsoft(verificadorSocial.microsoftHabilitado(), clientMs,
                        "https://login.microsoftonline.com/common"),
                new ProvedoresResponse.Institucional(verificadorSocial.institucionalHabilitado(),
                        verificadorSocial.provedorInstitucional().name(), dominios.lista(),
                        institucionalMs ? clientMs : verificadorSocial.googleClientIds().stream().findFirst().orElse(null),
                        institucionalMs ? "https://login.microsoftonline.com/" + dominio : "https://accounts.google.com",
                        "Entrar com conta institucional (" + String.join(", ", dominios.lista().stream().map(d -> "@" + d).toList()) + ")"));
    }

    @PostMapping("/esqueci-senha")
    @ResponseStatus(HttpStatus.ACCEPTED)
    @Operation(summary = "Envia o link de redefinição (válido por 30 min). Responde 202 mesmo se o e-mail não existir")
    public void esqueciSenha(@Valid @RequestBody EsqueciSenhaRequest req) {
        authService.solicitarRedefinicao(req.email());
    }

    @PostMapping("/redefinir-senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Define a nova senha usando o token recebido por e-mail")
    public void redefinirSenha(@Valid @RequestBody RedefinirSenhaRequest req) {
        authService.redefinirSenha(req);
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Dados do usuário logado (usado ao abrir o app)")
    public UsuarioResponse me() {
        return usuarioService.meusDados();
    }
}
