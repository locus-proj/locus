import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';

async function expectNoPageOverflow(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
}

test('busca pela Home, filtra e abre a clínica, limpa a busca e usa o Header', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Encontre atendimento especializado gratuito' }),
  ).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir para o conteúdo principal' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByLabel('Qual serviço você procura?').fill('Psicologia Infantil');
  await page.getByLabel('Localização').fill('Recife');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page).toHaveURL(/\/servicos\?service=.*&location=Recife$/);
  const cards = page.locator('app-clinic-card');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Núcleo de Psicologia Aplicada');

  const filters = page.getByRole('button', { name: 'Filtros', exact: true });
  if (await filters.isVisible()) await filters.click();
  await page.getByRole('checkbox', { name: 'Particular' }).check();
  await expect(page.getByText('Nenhum serviço ou clínica encontrado')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Particular' }).uncheck();
  await cards.first().getByRole('link', { name: 'Ver Detalhes e Agendar' }).click();
  await expect(page.getByRole('heading', { name: 'Núcleo de Psicologia Aplicada' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar para serviços' }).click();
  await expect(cards).toHaveCount(1);
  if (await filters.isVisible()) await filters.click();
  await page.getByRole('button', { name: 'Limpar todos os filtros' }).click();
  await expect(page).toHaveURL(/\/servicos$/);
  await expect(cards).toHaveCount(4);
  await expectNoPageOverflow(page);

  const menu = page.getByRole('button', { name: 'Abrir menu' });
  if (await menu.isVisible()) {
    await menu.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'Serviços', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Sobre', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'Sobre' })
    .click();
  await expect(page).toHaveURL(/\/sobre$/);
});

test('agenda, reagenda o mesmo registro e cancela a reserva', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-05T12:00:00-03:00'));
  await page.goto('/servicos/nucleo-psicologia');
  const booking = page.getByRole('region', { name: /Agendamento de Triagem/i });
  await booking.getByLabel('Especialidade / Serviço').selectOption({ label: 'Terapia de Grupo' });
  await expect(booking.getByRole('button', { name: '6 de Outubro', exact: true })).toBeDisabled();
  const date = booking.getByRole('button', { name: '7 de Outubro', exact: true });
  await date.focus();
  await page.keyboard.press('Enter');
  await expect(date).toHaveAttribute('aria-pressed', 'true');
  await expect(booking.getByRole('button', { name: /15:30.*16:30/ })).toBeDisabled();
  await booking.getByRole('button', { name: /09:00.*10:00/ }).click();
  await booking.getByRole('button', { name: 'Confirmar Agendamento', exact: true }).click();
  await page.getByRole('link', { name: 'Ver Meus Agendamentos' }).click();
  const cards = page.getByRole('article');
  const reservation = cards.filter({ hasText: 'Terapia de Grupo' });
  await expect(cards).toHaveCount(3);
  await expect(reservation).toContainText('09:00');
  await reservation.getByRole('button', { name: 'Reagendar' }).click();
  await expect(page).toHaveURL(/\?reagendar=/);
  const id = new URL(page.url()).searchParams.get('reagendar');
  expect(id).toBeTruthy();
  await booking.getByRole('button', { name: '9 de Outubro', exact: true }).click();
  await booking.getByRole('button', { name: /10:30.*11:30/ }).click();
  await booking.getByRole('button', { name: 'Confirmar Reagendamento' }).click();
  await page.getByRole('link', { name: 'Ver Meus Agendamentos' }).click();
  await expect(cards).toHaveCount(3);
  await expect(reservation).toContainText('10:30');
  await reservation.getByRole('button', { name: 'Reagendar' }).click();
  await expect(page).toHaveURL(/\?reagendar=/);
  expect(new URL(page.url()).searchParams.get('reagendar')).toBe(id);
  await page.goBack();
  await reservation.getByRole('button', { name: 'Cancelar' }).click();
  await expect(reservation).toHaveCount(0);
  await page.getByRole('button', { name: 'Ver Histórico' }).click();
  await expect(reservation).toContainText(/Cancelado/i);
  await expectNoPageOverflow(page);
});

test('valida perfil, descarta mudanças e atualiza o Header ao salvar', async ({ page }) => {
  await page.goto('/?demoPerfil=1');
  await page.getByRole('link', { name: /Olá, Barbara/ }).click();
  await page.getByRole('link', { name: 'Editar Perfil' }).click();
  const name = page.getByLabel('Nome Completo');
  await name.fill('');
  await page.getByRole('button', { name: 'Salvar Alterações' }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('Beatriz Silva');
  await page.getByRole('link', { name: 'Cancelar', exact: true }).click();
  await expect(page.getByRole('link', { name: /Olá, Barbara/ })).toBeVisible();

  await page.getByRole('link', { name: 'Editar Perfil' }).click();
  await name.fill('Beatriz Silva');
  await page.getByLabel('E-mail').fill('beatriz@example.com');
  await page.getByRole('button', { name: 'Salvar Alterações' }).click();
  await expect(page.getByRole('link', { name: /Olá, Beatriz/ })).toBeVisible();
  await expect(page.getByText('beatriz@example.com')).toBeVisible();
  await expectNoPageOverflow(page);
});

test('valida login, cadastro e recuperação demonstrativa por link', async ({ page }) => {
  await page.goto('/auth/login');
  const email = page.getByLabel('E-mail', { exact: true });
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('teste@example.com');
  await page.getByLabel('Senha', { exact: true }).fill('Teste1234');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Nenhuma sessão foi iniciada');
  await page.getByRole('link', { name: 'Cadastre-se' }).click();
  await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
  await expect(page.getByLabel('E-mail', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('link', { name: 'Entrar', exact: true }).click();
  await page.getByRole('link', { name: 'Esqueci minha senha' }).click();
  await page.getByLabel('E-mail cadastrado').fill('teste@example.com');
  await page.getByRole('button', { name: 'Visualizar próxima etapa' }).click();
  await expect(page).toHaveURL(/\/auth\/verificar-email$/);
  await page.getByRole('button', { name: 'Reenviar' }).click();
  await expect(page.getByRole('status')).toContainText('Nenhum e-mail foi enviado');
  await page.getByRole('link', { name: 'Visualizar a tela de nova senha' }).click();
  await page.getByLabel('Nova senha', { exact: true }).fill('Teste1234');
  await page.getByLabel('Confirmar nova senha').fill('Outra1234');
  await page.getByRole('button', { name: 'Salvar nova senha' }).click();
  await expect(page.getByRole('alert')).toContainText('As senhas não coincidem');
  await expect(page.getByLabel('Confirmar nova senha')).toBeFocused();
  await page.getByLabel('Confirmar nova senha').fill('Teste1234');
  await page.getByRole('button', { name: 'Salvar nova senha' }).click();
  await expect(page.getByText(/Nenhuma senha foi alterada/)).toBeVisible();
  await expectNoPageOverflow(page);
});

test('modera solicitações, mantém o catálogo local e detecta conflito na agenda', async ({
  page,
}) => {
  await page.goto('/admin');
  await expect(page.getByText(/Modo demonstração/)).toBeVisible();
  const review = page.getByRole('article', { name: 'Novo horário de triagem aos sábados' });
  await review.getByRole('button', { name: 'Rejeitar' }).click();
  await expect(review.getByRole('alert')).toContainText('Informe uma mensagem');
  await expect(review.getByLabel('Mensagem para o responsável')).toBeFocused();
  await review.getByLabel('Mensagem para o responsável').fill('Confira a publicação anterior.');
  await review.getByRole('button', { name: 'Rejeitar' }).click();
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await expect(review).toContainText('Rejeitado');
  await page.getByRole('button', { name: 'Aprovados', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(1);

  await page.getByRole('link', { name: 'Catálogo de serviços' }).click();
  const newService = page.getByRole('button', { name: 'Novo serviço' });
  await newService.click();
  const dialog = page.getByRole('dialog', { name: 'Novo serviço' });
  await expect(dialog.getByLabel('Nome do serviço')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Fechar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(newService).toBeFocused();
  await newService.click();
  await dialog.getByLabel('Nome do serviço').fill('Sessão demonstrativa');
  await dialog.getByLabel('Público atendido').fill('Adultos');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await page.getByRole('button', { name: 'Editar Sessão demonstrativa' }).click();
  const edit = page.getByRole('dialog', { name: 'Editar serviço' });
  await edit.getByLabel('Nome do serviço').fill('Sessão revisada');
  await edit.getByRole('button', { name: 'Salvar' }).click();
  await page.getByRole('searchbox', { name: 'Buscar serviço' }).fill('Sessão revisada');
  await expect(page.getByRole('row', { name: /Sessão revisada/ })).toBeVisible();
  await expectNoPageOverflow(page);

  await page.getByRole('link', { name: 'Agenda de profissionais' }).click();
  await page.getByLabel('Data', { exact: true }).fill('2026-10-05');
  await page.getByRole('button', { name: 'Adicionar' }).click();
  await expect(page.getByRole('alert')).toContainText('sobrepõe');
  await expectNoPageOverflow(page);
});
