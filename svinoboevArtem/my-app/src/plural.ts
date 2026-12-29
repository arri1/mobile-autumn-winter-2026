// 1 пост, 2 поста, 5 постов
export function plural(n: number, one: string, few: string, many: string) {
  const tens = n % 100;
  const units = n % 10;
  if (tens > 10 && tens < 20) return many;
  if (units === 1) return one;
  return units > 1 && units < 5 ? few : many;
}
