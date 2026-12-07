import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';

const pages = [
  ['/', 'Encontre atendimento especializado gratuito'],
  ['/sobre', /As clínicas-escola da Unit/],
  ['/suporte', 'Como podemos ajudar?'],
  ['/auth/login', 'Bem-vindo de volta'],
  ['/auth/cadastro', 'Cadastre-se'],
  ['/auth/alterar-senha', 'Alterar senha'],
  ['/auth/verificar-email', 'Verifique seu e-mail'],
  ['/auth/nova-senha', 'Crie uma nova senha'],
  ['/auth/senha-alterada', 'Demonstração concluída'],
  ['/servicos', 'Serviços'],
  ['/servicos/nucleo-psicologia', 'Núcleo de Psicologia Aplicada'],
  ['/perfil?demoPerfil=1', 'Meus Agendamentos'],
  ['/perfil/editar?demoPerfil=1', 'Editar Perfil'],
  ['/admin/moderacao', 'Moderação de cadastros'],
  ['/admin/catalogo', 'Catálogo de serviços'],
  ['/admin/agenda', 'Agenda de profissionais'],
] as const;

async function audit(page: Page, state: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect
    .soft(
      violations.map(
        ({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`,
      ),
      state,
    )
    .toEqual([]);
}

test('audita as páginas e os estados interativos com axe', async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(new Date('2026-10-05T12:00:00-03:00'));
  for (const [path, heading] of pages) {
    await test.step(path, async () => {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await audit(page, path);

      if (path === '/' && page.viewportSize()!.width < 769) {
        await page.getByRole('button', { name: 'Abrir menu' }).click();
        await audit(page, 'menu mobile aberto');
      }
      if (path === '/auth/login') {
        await page.getByRole('button', { name: 'Entrar', exact: true }).click();
        await audit(page, 'login com erros');
      }
      if (path === '/servicos/nucleo-psicologia') {
        await page.getByRole('button', { name: '6 de Outubro', exact: true }).click();
        await page.getByRole('button', { name: /09:00.*10:00/ }).click();
        await audit(page, 'dia e horário selecionados');
      }
      if (path === '/admin/catalogo') {
        await page.getByRole('button', { name: 'Novo serviço' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await audit(page, 'modal de novo serviço');
      }
    });
  }
});
