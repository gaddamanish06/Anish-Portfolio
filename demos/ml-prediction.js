'use strict';
// Coefficients from the repository's sklearn LinearRegression training script,
// rounded at machine precision (source: c72ee84698854dc29dc8abfb102b6c8afd979c1b).
const form = document.querySelector('#prediction');
const result = document.querySelector('#result');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const input = new FormData(form);
  const [study, sleep, attendance] = ['study_hours', 'sleep_hours', 'attendance'].map((field) => Number(input.get(field)));
  if (![study, sleep, attendance].every(Number.isFinite)) return;
  const score = Math.max(0, Math.min(100, 40.5 + 2 * study + sleep + 0.3 * attendance));
  result.textContent = 'Predicted sample score: ' + score.toFixed(2) + ' / 100';
});
