'use strict';

const palettes = {
  clay: { paper: '#f6ab93', ink: '#2b253f' },
  sage: { paper: '#d6e2ae', ink: '#29382d' },
  ink: { paper: '#d3d4ff', ink: '#27264b' }
};
const fonts = {
  sans: 'Arial, sans-serif',
  serif: 'Georgia, serif',
  mono: '"Courier New", monospace'
};

const form = document.querySelector('#brand-form');
const examples = document.querySelector('#examples');
const presets = [...form.querySelectorAll('[data-palette]')];
const canvases = [...examples.querySelectorAll('[data-vessel]')];

function updateExamples() {
  const { name, slogan, paper, ink, font } = form.elements;
  const title = name.value.trim() || name.defaultValue;
  const tagline = slogan.value.trim() || slogan.defaultValue;
  document.querySelectorAll('[data-name]').forEach((item) => { item.textContent = title; });
  document.querySelectorAll('[data-slogan]').forEach((item) => { item.textContent = tagline; });
  examples.querySelector('.poster').classList.toggle('is-long-name', title.length > 10);
  examples.querySelectorAll('.mock').forEach((mock) => mock.classList.toggle('is-long-slogan', tagline.length > 23));
  examples.style.setProperty('--paper', paper.value);
  examples.style.setProperty('--ink', ink.value);
  examples.style.setProperty('--on-paper', legibleColor(paper.value, ink.value));
  examples.style.setProperty('--on-ink', legibleColor(ink.value, paper.value));
  examples.style.setProperty('--brand-font', fonts[font.value]);
  presets.forEach((button) => {
    const palette = palettes[button.dataset.palette];
    button.setAttribute('aria-pressed', String(palette.paper === paper.value && palette.ink === ink.value));
  });
  document.querySelector('#print-paper').textContent = paper.value.toUpperCase();
  document.querySelector('#print-ink').textContent = ink.value.toUpperCase();
  document.querySelector('#print-font').textContent = font.selectedOptions[0].textContent;
  canvases.forEach((canvas) => drawArt(canvas, paper.value, ink.value));
}

form.addEventListener('input', updateExamples);
form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('reset', () => requestAnimationFrame(updateExamples));
presets.forEach((button) => button.addEventListener('click', () => {
  const palette = palettes[button.dataset.palette];
  form.elements.paper.value = palette.paper;
  form.elements.ink.value = palette.ink;
  updateExamples();
}));
document.querySelectorAll('[data-print]').forEach((button) => button.addEventListener('click', () => window.print()));
window.addEventListener('beforeprint', updateExamples);

updateExamples();
