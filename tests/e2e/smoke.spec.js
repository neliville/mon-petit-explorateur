import { test, expect } from '@playwright/test';

/** Répond (bien ou mal) à l'exercice affiché, jusqu'à pouvoir continuer. */
async function answerCurrent(page) {
  await expect(page.locator('.exercise')).toBeVisible();
  for (let attempt = 0; attempt < 3; attempt++) {
    if (await page.getByRole('button', { name: 'Continuer' }).isVisible()) break;
    const pad = page.getByRole('group', { name: 'Pavé numérique' });
    const options = page.getByRole('group', { name: 'Réponses possibles' });
    const tokens = page.getByRole('group', { name: 'Mots de la phrase' });
    const keyboard = page.getByRole('group', { name: 'Clavier' });
    if (await keyboard.isVisible()) {
      const n = await page.locator('.letter-box').count();
      const typed = await page.locator('.letter-box:not(:empty)').count();
      for (let k = typed; k < n; k++) await keyboard.getByRole('button', { name: 'a', exact: true }).click();
    } else if (await pad.isVisible()) {
      await pad.getByRole('button', { name: '1', exact: true }).click();
    } else if (await options.isVisible()) {
      await options.locator('button:not([disabled])').first().click();
    } else if (await tokens.isVisible()) {
      await tokens.locator('button').first().click();
    } else {
      // rangement : on touche toutes les étiquettes restantes
      const order = page.locator('.order-answer');
      await expect(order).toBeVisible();
      const remaining = page.locator('.exercise .tokens:not(.order-answer) button.token:not([disabled])');
      while ((await remaining.count()) > 0) await remaining.first().click();
    }
    await page.getByRole('button', { name: /Valider/ }).click();
  }
  await page.getByRole('button', { name: 'Continuer' }).click();
  // attendre l'enregistrement et l'affichage de la question suivante
  await expect(page.getByRole('button', { name: 'Continuer' })).toHaveCount(0);
}

test('parcours complet : profil, mission, persistance, espace parent, hors connexion', async ({ page, context }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByLabel('Ton prénom ou un surnom').fill('Lina');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Découvrir mon aventure' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lina');
  await page.screenshot({ path: 'test-results/01-accueil.png', fullPage: true });

  // Démarrer la mission : une seule interaction depuis l'accueil
  await page.getByTestId('start-mission').click();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await page.screenshot({ path: 'test-results/02-exercice.png', fullPage: true });

  // Répondre à 2 questions puis interrompre : la séance doit pouvoir reprendre
  await answerCurrent(page);
  await answerCurrent(page);
  await page.getByRole('button', { name: /pause/i }).click();
  await page.reload();
  await expect(page.getByText('On reprend ?')).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-label', /Question 3 sur/);

  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.exercise, h1:has-text("Mission accomplie")').first()).toBeVisible();
    if (await page.getByText(/Mission accomplie/).isVisible()) break;
    await answerCurrent(page);
  }
  await expect(page.getByText(/Mission accomplie/)).toBeVisible();
  // fête de fin de mission : calque de confettis présent, sans bloquer les clics
  await expect(page.locator('canvas.celebration-layer')).toHaveCount(1);
  await expect(page.locator('canvas.celebration-layer')).toHaveCSS('pointer-events', 'none');
  await page.screenshot({ path: 'test-results/03-fin.png', fullPage: true });
  await page.getByRole('button', { name: "Retour à l'accueil" }).click();
  await page.reload();
  await expect(page.getByText(/Mission du jour accomplie/)).toBeVisible();

  // Espace parent
  await page.getByRole('button', { name: 'Espace parent' }).click();
  const label = await page.locator('label.field').first().innerText();
  const [, a, b] = label.match(/(\d+) × (\d+)/);
  await page.locator('label.field input').fill(String(Number(a) * Number(b)));
  await page.getByRole('button', { name: 'Entrer' }).click();
  await expect(page.getByText('Couverture du programme')).toBeVisible();
  await page.screenshot({ path: 'test-results/04-parent.png', fullPage: true });
  await page.getByRole('link', { name: 'Compétences' }).click();
  await expect(page.locator('table tbody tr').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/05-matrice.png', fullPage: true });

  // Hors connexion après initialisation
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForTimeout(1000);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lina');
  await context.setOffline(false);
});

test('dictée des mots de la semaine préparée par le parent', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByLabel('Ton prénom ou un surnom').fill('Lina');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Découvrir mon aventure' }).click();

  // Parent : saisir les mots et préparer la dictée
  await page.getByRole('button', { name: 'Espace parent' }).click();
  const label = await page.locator('label.field').first().innerText();
  const [, a, b] = label.match(/(\d+) × (\d+)/);
  await page.locator('label.field input').fill(String(Number(a) * Number(b)));
  await page.getByRole('button', { name: 'Entrer' }).click();
  await page.getByRole('link', { name: 'Séances' }).click();
  await page.getByLabel('Liste de mots').fill('lapin | Le lapin mange une carotte.');
  await page.getByRole('button', { name: 'Préparer une dictée de ces mots' }).click();
  await expect(page.getByText('Dictée préparée')).toBeVisible();
  await page.getByRole('button', { name: 'Espace enfant' }).click();

  // Enfant : la dictée apparaît sur l'accueil
  await page.locator('.card', { hasText: 'Dictée des mots de la semaine' }).getByRole('button', { name: 'Commencer' }).click();
  const keyboard = page.getByRole('group', { name: 'Clavier' });
  await expect(keyboard).toBeVisible();
  await expect(page.locator('.letter-box')).toHaveCount(5);
  await expect(page.getByText('· 1/1')).toBeVisible();
  // Sans voix française (navigateur de test), le mot s'affiche puis se cache
  await expect(page.getByRole('button', { name: /Revoir le mot/ })).toBeVisible();

  const type = async (word) => { for (const ch of word) await keyboard.getByRole('button', { name: ch, exact: true }).click(); };
  await type('lapim');
  await page.getByRole('button', { name: /Valider/ }).click();
  await expect(page.locator('.letter-box--ko')).toHaveCount(1);
  await page.screenshot({ path: 'test-results/06-dictee.png', fullPage: true });
  await page.locator('.letter-box--ko').click();
  await type('n');
  await page.getByRole('button', { name: /Valider/ }).click();
  await expect(page.getByText(/Tu as réussi|y es arrivé/)).toBeVisible();
});
