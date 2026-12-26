export function iniciais(nome?: string): string {
  if (!nome?.trim()) return 'GV';
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('');
}
