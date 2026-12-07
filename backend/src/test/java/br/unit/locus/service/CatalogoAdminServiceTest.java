package br.unit.locus.service;

import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.model.enums.TipoCusto;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Regra de negócio que antes seria um CHECK no banco e agora vive no Java. */
class CatalogoAdminServiceTest {

    @Test
    void gratuitoComValorEhRecusado() {
        assertThatThrownBy(() -> CatalogoAdminService.validarCusto(TipoCusto.GRATUITO, new BigDecimal("10.00")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("gratuitos");
    }

    @Test
    void combinacoesValidas() {
        assertThatCode(() -> CatalogoAdminService.validarCusto(TipoCusto.GRATUITO, null)).doesNotThrowAnyException();
        assertThatCode(() -> CatalogoAdminService.validarCusto(TipoCusto.PRECO_SOCIAL, new BigDecimal("20"))).doesNotThrowAnyException();
        assertThatCode(() -> CatalogoAdminService.validarCusto(TipoCusto.PAGO, null)).doesNotThrowAnyException();
    }
}
