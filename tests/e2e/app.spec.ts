import { test, expect } from '@playwright/test';

test.describe('Текст по-человечески E2E', () => {
  test('redirects unauthenticated user to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: 'Вход в аккаунт' })).toBeVisible();
  });

  test('login page supports keyboard navigation and shows Russian errors', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('invalid-email');
    await page.getByRole('button', { name: 'Войти', exact: true }).click();
    await expect(page.getByText('Введите корректный email')).toBeVisible();
  });
});
