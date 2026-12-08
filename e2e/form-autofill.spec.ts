import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from '@playwright/test';
import { resolveTokenColor } from './css-token-utils.js';

const css = ['@dvmarques/admin-ds-tokens/styles.css', '@dvmarques/admin-ds-components/styles.css']
	.map((path) => readFileSync(require.resolve(path), 'utf8'))
	.join('\n');

for (const theme of ['light', 'dark'] as const) {
	test(`autofill preserva tema e estados em ${theme}`, async ({ page, context }) => {
		const { AdsInput, AdsPasswordInput } = await import('@dvmarques/admin-ds-components');
		const markup = renderToStaticMarkup(
			createElement(
				'form',
				{},
				createElement(AdsInput, {
					id: 'username',
					'aria-label': 'Usuário',
					autoComplete: 'username',
				}),
				createElement(AdsPasswordInput, {
					id: 'password',
					'aria-label': 'Senha',
					autoComplete: 'current-password',
					validationState: 'error',
				}),
				createElement(AdsInput, { id: 'disabled', 'aria-label': 'Desabilitado', disabled: true }),
				createElement(AdsInput, {
					id: 'readonly',
					'aria-label': 'Somente leitura',
					readOnly: true,
				}),
			),
		);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.setContent(
			`<!doctype html><html data-theme="${theme}"><head><style>${css}</style></head><body>${markup}</body></html>`,
		);

		// Chromium permite forçar a pseudo-classe real, sem injetar CSS de teste nem usar credenciais.
		// Isso valida a aparência, não a integração com o gerenciador de senhas.
		const session = await context.newCDPSession(page);
		await session.send('DOM.enable');
		await session.send('CSS.enable');
		const { root } = await session.send('DOM.getDocument');

		for (const selector of ['#username', '#password', '#disabled', '#readonly']) {
			const control = page.locator(selector);
			const { nodeId } = await session.send('DOM.querySelector', {
				nodeId: root.nodeId,
				selector,
			});
			const styles = () =>
				control.evaluate((element) => {
					const style = getComputedStyle(element);
					return {
						background: style.backgroundColor,
						color: style.color,
						border: style.borderColor,
						opacity: style.opacity,
						shadow: style.boxShadow,
						outline: style.outlineColor,
						outlineWidth: style.outlineWidth,
						outlineStyle: style.outlineStyle,
					};
				});
			const focus = selector !== '#disabled';
			const states = focus ? ['focus', 'focus-visible'] : [];
			await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: states });
			const manual = await styles();

			await session.send('CSS.forcePseudoState', {
				nodeId,
				forcedPseudoClasses: [...states, 'autofill'],
			});
			await expect(control).toHaveCSS('box-shadow', /inset/);
			const filled = await styles();
			const autofillInk = await control.evaluate((element) => {
				const style = getComputedStyle(element);
				return {
					fill: style.webkitTextFillColor,
					caret: style.caretColor,
				};
			});
			// `currentColor` no CSS distribuído alinha preenchimento e cursor no autofill.
			expect(autofillInk.fill).toBe(autofillInk.caret);
			expect(filled.shadow).toContain(manual.background);
			expect(filled.border).toBe(manual.border);
			expect(filled.opacity).toBe(manual.opacity);
			expect(filled.outlineWidth).toBe(manual.outlineWidth);
			expect(filled.outlineStyle).toBe(manual.outlineStyle);
			if (focus) {
				expect(filled.outline).toBe(manual.outline);
				expect(parseFloat(manual.outlineWidth)).toBeGreaterThan(0);
				// Compare somente as sombras visíveis: as camadas transparentes do Tailwind
				// são detalhes internos, e a última camada é substituída pelo preenchimento.
				const shadows = manual.shadow
					.split(/,(?![^()]*\))/)
					.map((shadow) => shadow.trim())
					.filter((shadow) => !shadow.includes('rgba(0, 0, 0, 0)'));
				expect(shadows.length).toBeGreaterThan(0);
				for (const shadow of shadows) expect(filled.shadow).toContain(shadow);
			}

			await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
			await expect(control).not.toHaveCSS('box-shadow', /inset/);
		}

		await page.locator('html').evaluate((element) => {
			element.style.setProperty('--ads-color-form-background', 'rgb(35, 45, 55)');
			element.style.setProperty('--ads-color-text', 'rgb(225, 235, 245)');
		});
		const { nodeId } = await session.send('DOM.querySelector', {
			nodeId: root.nodeId,
			selector: '#username',
		});
		await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['autofill'] });
		const formBackground = await resolveTokenColor(page, '--ads-color-form-background', 'html');
		await expect(page.locator('#username')).toHaveCSS(
			'box-shadow',
			new RegExp(
				`${formBackground.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*inset|inset.*${formBackground.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
			),
		);
		const usernameInk = await page.locator('#username').evaluate((element) => {
			const style = getComputedStyle(element);
			return { fill: style.webkitTextFillColor, caret: style.caretColor };
		});
		expect(usernameInk.fill).toBe(usernameInk.caret);
		await page.emulateMedia({ forcedColors: 'active' });
		await expect(page.locator('#username')).not.toHaveCSS('box-shadow', /inset/);
		await session.detach();
	});
}
