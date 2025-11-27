import { test, expect } from '@playwright/test';

const TEST_USER = {
  name: 'Test User',
  email: `test-${Date.now()}@example.com`,
  password: 'TestPassword123!',
};

test.describe('Task Management E2E', () => {
  test('deve completar fluxo completo: cadastro, login, criar task, editar, concluir', async ({
    page,
  }) => {
    test.setTimeout(60000);

    await test.step('Cadastrar novo usuário', async () => {
      await page.goto('/auth/register', { waitUntil: 'networkidle' });
      await page.waitForSelector('input[id="name"]', { timeout: 10000 });

      await page.fill('input[name="name"], input[id="name"]', TEST_USER.name);
      await page.fill('input[name="email"], input[id="email"]', TEST_USER.email);
      await page.fill('input[name="password"], input[id="password"]', TEST_USER.password);
      await page.fill('input[name="confirmPassword"], input[id="confirmPassword"]', TEST_USER.password);
      
      await page.click('button[type="submit"]:has-text("Criar Conta"), button:has-text("Cadastrar"), button:has-text("Registrar")');
      await page.waitForURL(/\/auth\/login/, { timeout: 10000 });
    });

    await test.step('Fazer login após cadastro', async () => {
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('input[id="email"], input[type="email"]', { timeout: 5000 });
      
      await page.fill('input[id="email"], input[name="email"]', TEST_USER.email);
      await page.fill('input[id="password"], input[name="password"]', TEST_USER.password);
      await page.click('button[type="submit"]');
      
      await page.waitForURL(/\/dashboard/, { timeout: 15000 });
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    });

    await test.step('Criar nova task', async () => {
      await page.waitForURL(/\/dashboard/, { timeout: 5000 });
      await page.waitForLoadState('networkidle');
      
      const tasksLink = page.locator('a[href="/dashboard/tasks"], button:has-text("Tasks")').first();
      await tasksLink.waitFor({ state: 'visible', timeout: 5000 });
      await tasksLink.click();
      
      await page.waitForURL(/\/dashboard\/tasks/, { timeout: 10000 });
      await page.waitForLoadState('networkidle');

      const createButton = page.locator('button:has-text("Nova Task"), button:has-text("Criar Task"), button:has-text("Adicionar")').first();
      await createButton.waitFor({ state: 'visible', timeout: 5000 });
      await createButton.click();
      
      await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
      await page.waitForSelector('input[id="title"]', { timeout: 5000 });

      const dialog = page.locator('[role="dialog"]');
      await dialog.locator('input[id="title"]').fill('Task de Teste E2E');
      await dialog.locator('input[id="description"]').fill('Descrição da task de teste');
      
      await dialog.locator('button[type="submit"]').click();
      await page.waitForSelector('[role="dialog"]', { state: 'hidden', timeout: 10000 });
      await expect(page.locator('text=Task de Teste E2E')).toBeVisible({ timeout: 10000 });
    });

    await test.step('Editar task criada', async () => {
      const editButton = page.locator('button[aria-label="Editar task"]').first();
      await editButton.waitFor({ state: 'visible', timeout: 5000 });
      await editButton.click();

      await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
      const dialog = page.locator('[role="dialog"]');
      await dialog.locator('input[id="title"]').waitFor({ state: 'visible', timeout: 5000 });

      await dialog.locator('input[id="title"]').clear();
      await dialog.locator('input[id="title"]').fill('Task de Teste E2E - Editada');
      
      await dialog.locator('button[type="submit"]').click();
      await page.waitForSelector('[role="dialog"]', { state: 'hidden', timeout: 10000 });
      await expect(page.locator('text=Task de Teste E2E - Editada')).toBeVisible({ timeout: 10000 });
    });

    await test.step('Concluir task', async () => {
      const taskElement = page.locator('text=Task de Teste E2E - Editada').first();
      await taskElement.waitFor({ state: 'visible', timeout: 5000 });
      
      const statusSelect = page.locator('select[aria-label="Alterar status da task"]').first();
      await statusSelect.waitFor({ state: 'visible', timeout: 5000 });
      
      await statusSelect.selectOption('done');
      await expect(statusSelect).toHaveValue('done', { timeout: 5000 });
    });
  });

  test('deve validar formulário de task', async ({ page }) => {
    const testEmail = `test-${Date.now() + 1000}@example.com`;
    
    await test.step('Criar usuário de teste', async () => {
      await page.goto('/auth/register', { waitUntil: 'networkidle' });
      await page.waitForSelector('input[id="name"]', { timeout: 10000 });
      
      await page.fill('input[id="name"]', TEST_USER.name);
      await page.fill('input[id="email"]', testEmail);
      await page.fill('input[id="password"]', TEST_USER.password);
      await page.fill('input[id="confirmPassword"]', TEST_USER.password);
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/auth\/login/, { timeout: 10000 });
    });

    await test.step('Fazer login', async () => {
      await page.waitForSelector('input[id="email"]', { timeout: 5000 });
      await page.fill('input[id="email"]', testEmail);
      await page.fill('input[id="password"]', TEST_USER.password);
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/dashboard/, { timeout: 15000 });
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    });

    await test.step('Navegar para tasks', async () => {
      await page.waitForURL(/\/dashboard/, { timeout: 5000 });
      await page.waitForLoadState('networkidle');
      
      const tasksLink = page.locator('a[href="/dashboard/tasks"], button:has-text("Tasks")').first();
      await tasksLink.waitFor({ state: 'visible', timeout: 5000 });
      await tasksLink.click();
      
      await page.waitForURL(/\/dashboard\/tasks/, { timeout: 10000 });
      await page.waitForLoadState('networkidle');
    });

    const createButton = page.locator('button:has-text("Nova Task"), button:has-text("Criar Task")').first();
    await createButton.waitFor({ state: 'visible', timeout: 5000 });
    await createButton.click();
    
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
    const dialog = page.locator('[role="dialog"]');
    await dialog.locator('input[id="title"]').waitFor({ state: 'visible', timeout: 5000 });
    
    await dialog.locator('button[type="submit"]').click();
    
    const errorMessage = dialog.locator('text=Título é obrigatório');
    await expect(errorMessage).toBeVisible({ timeout: 3000 });
  });
});


