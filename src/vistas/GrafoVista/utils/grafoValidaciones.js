export function normalizarNumero(valor) {
  return String(valor == null ? "" : valor)
    .trim()
    .replace(",", ".");
}

export function esNumeroValido(valor) {
  const numeroNormalizado = normalizarNumero(valor);
  return /^-?\d+(\.\d+)?$/.test(numeroNormalizado) &&
    Number.isFinite(Number(numeroNormalizado));
}