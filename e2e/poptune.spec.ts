import { test, expect } from '@playwright/test';
import { mockDeezerRoutes } from './fixtures/deezer-mock';

test.describe('Poptune mobile core journeys', () => {
  test.beforeEach(async ({ page }) => {
    await mockDeezerRoutes(page);
  });

  test('Welcome -> Guest -> Home -> Search -> Play -> Now Playing -> Like -> Playlist CRUD + Undo', async ({
    page,
    browserName,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chrome', 'Mobile journey runs on mobile-chrome project');
    void browserName;

    // 1. Welcome -> Guest
    await page.goto('/welcome');
    await expect(page.getByRole('heading', { name: 'Poptune' })).toBeVisible();
    await expect(page.getByText('Turn it up. Make it pop.')).toBeVisible();
    await page.screenshot({ path: 'test-results/01-welcome.png' });

    await page.getByRole('button', { name: /Coba tanpa akun/i }).click();
    await page.waitForURL('**/');
    await expect(page.getByRole('heading', { name: 'Top Indonesia' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Top Global' })).toBeVisible();
    await page.screenshot({ path: 'test-results/02-home.png' });

    // 2. Search "hindia" -> tap track -> active row + equalizer + MiniPlayer -> Now Playing
    await page.getByRole('link', { name: 'Cari' }).click();
    await page.waitForURL('**/search');
    await expect(page.getByText('Jelajahi semua genre')).toBeVisible();
    await page.screenshot({ path: 'test-results/03-search-empty.png' });

    const searchInput = page.getByPlaceholder(/Cari lagu, artis, atau album/i);
    await searchInput.focus();
    await searchInput.fill('hindia');
    await expect(page.getByTestId('track-row-3001')).toBeVisible();
    await page.screenshot({ path: 'test-results/03b-search-focused.png' });

    await page.getByRole('button', { name: /Putar Rumah Ke Rumah/i }).click();
    await expect(page.getByTestId('track-row-3001')).toContainText('Rumah Ke Rumah');
    await expect(page.getByTestId('equalizer')).toBeVisible();
    await expect(page.getByTestId('mini-player')).toBeVisible();

    // Open Now Playing
    await page.getByRole('link', { name: /Buka layar sedang diputar/i }).click();
    await page.waitForURL('**/now-playing');
    await expect(page.getByTestId('now-playing-screen')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Antrean' })).toBeVisible();
    await page.screenshot({ path: 'test-results/04-now-playing.png' });

    // Like track from Now Playing (dismiss guest nudge sheet if it appears)
    await page.getByRole('button', { name: /Sukai lagu/i }).click();
    const skipNudge = page.getByRole('button', { name: 'Lewati' });
    if (await skipNudge.isVisible({ timeout: 1500 }).catch(() => false)) {
      await skipNudge.click();
    }

    // Close Now Playing back to Search, then open Library
    await page.getByRole('button', { name: /Tutup layar sekarang diputar/i }).click();
    await page.getByRole('link', { name: 'Library' }).click();
    await page.waitForURL('**/library');
    await expect(page.getByText('Koleksimu')).toBeVisible();
    await expect(page.getByText('1 lagu disukai')).toBeVisible();

    for (const label of ['Playlist', 'Artis', 'Album']) {
      const box = await page
        .getByTestId('library-filter-chips')
        .getByRole('button', { name: label, exact: true })
        .boundingBox();
      expect(box, `Chip ${label} missing`).not.toBeNull();
      expect(box!.height, `Chip ${label} squished`).toBeGreaterThanOrEqual(44);
    }

    // Create playlist "Vibe Senja"
    await page.getByRole('button', { name: /\+ Playlist/i }).click();
    await page.getByLabel(/Nama playlist/i).fill('Vibe Senja');
    await page.getByRole('button', { name: 'Buat playlist' }).click();
    await expect(page.getByRole('link', { name: /Vibe Senja/i })).toBeVisible();
    await page.screenshot({ path: 'test-results/05-library.png' });

    // Add track to "Vibe Senja" from Liked Songs + verify duplicate guard
    await page.getByRole('link', { name: /Liked Songs/i }).click();
    await page.waitForURL('**/liked');
    await page.getByRole('button', { name: /Opsi lagu Rumah Ke Rumah/i }).click();
    await page.getByRole('button', { name: 'Tambah ke playlist' }).click();
    await page.getByRole('button', { name: /Vibe Senja/i }).click();
    await expect(page.getByText('Ditambahkan ke Vibe Senja')).toBeVisible();

    // Duplicate add check
    await page.getByRole('button', { name: /Opsi lagu Rumah Ke Rumah/i }).click();
    await page.getByRole('button', { name: 'Tambah ke playlist' }).click();
    await page.getByRole('button', { name: /Vibe Senja/i }).click();
    await expect(page.getByText('Sudah ada di playlist ini')).toBeVisible();

    // Open Vibe Senja -> Delete -> Confirm -> Undo restores it
    await page.getByRole('link', { name: 'Library' }).click();
    await page.getByRole('link', { name: /Vibe Senja/i }).click();
    await page.getByRole('button', { name: /Hapus playlist/i }).click();
    await expect(page.getByText('Hapus "Vibe Senja"?')).toBeVisible();
    await page.getByRole('button', { name: /^Hapus$/i }).click();

    await page.waitForURL('**/library');
    await page.getByRole('button', { name: 'Urungkan' }).click();
    await expect(page.getByRole('link', { name: /Vibe Senja/i })).toBeVisible();

    // Toggle dark mode on Profile and capture screenshot
    await page.getByRole('link', { name: 'Profil' }).click();
    await page.waitForURL('**/profile');
    await page.getByRole('switch', { name: /Tema gelap/i }).click();
    await page.waitForTimeout(220);
    await page.screenshot({ path: 'test-results/06-profile-dark.png' });
  });

  test('Mobile geometry: zero horizontal overflow and >= 44px touch targets at 360px and 390px', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chrome', 'Geometry audit runs on mobile-chrome project');

    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/welcome');
      await page.getByRole('button', { name: /Coba tanpa akun/i }).click();
      await page.waitForURL('**/');
      await expect(page.getByRole('heading', { name: 'Top Indonesia' })).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(false);

      const navTargetCheck = await page.evaluate(() => {
        const navLinks = Array.from(document.querySelectorAll('nav a'));
        return navLinks.map((el) => {
          const rect = el.getBoundingClientRect();
          return { text: el.textContent?.trim(), w: Math.round(rect.width), h: Math.round(rect.height) };
        });
      });

      for (const link of navTargetCheck) {
        expect(link.w, `Nav link ${link.text} width < 44`).toBeGreaterThanOrEqual(44);
        expect(link.h, `Nav link ${link.text} height < 44`).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('Desktop viewport renders centered <= 430px phone frame without QR aside', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-frame', 'Desktop frame check runs on desktop-frame project');

    await page.goto('/welcome');
    await expect(page.getByTestId('desktop-qr')).toHaveCount(0);
    await expect(page.getByText('Paling nyaman dibuka di HP')).toHaveCount(0);

    const frameBox = await page.getByTestId('mobile-phone-frame').boundingBox();
    expect(frameBox).not.toBeNull();
    expect(frameBox!.width).toBeLessThanOrEqual(436);
    const frameCenterX = frameBox!.x + frameBox!.width / 2;
    expect(Math.abs(frameCenterX - 640)).toBeLessThanOrEqual(4);
    await page.screenshot({ path: 'test-results/07-desktop-frame.png' });
  });
});
