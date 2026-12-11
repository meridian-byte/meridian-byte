// Generic shallow snake_case <-> camelCase key mappers
type CamelCaseKey<S extends string> = S extends `${infer Head}_${infer Tail}`
  ? `${Head}${Capitalize<CamelCaseKey<Tail>>}`
  : S;

type SnakeCaseKey<S extends string> = S extends `${infer Head}${infer Tail}`
  ? Tail extends Uncapitalize<Tail>
    ? `${Lowercase<Head>}${SnakeCaseKey<Tail>}`
    : `${Lowercase<Head>}_${SnakeCaseKey<Uncapitalize<Tail>>}`
  : S;

export type CamelCaseRecord<T> = {
  [K in keyof T as K extends string ? CamelCaseKey<K> : K]: T[K];
};

export type SnakeCaseRecord<T> = {
  [K in keyof T as K extends string ? SnakeCaseKey<K> : K]: T[K];
};

const toCamelKey = (key: string) =>
  key.replace(/_([a-z0-9])/g, (_, char: string) => char.toUpperCase());

const toSnakeKey = (key: string) =>
  key.replace(/[A-Z]/g, (char: string) => `_${char.toLowerCase()}`);

export function mapKeysToCamel<TRow extends Record<string, unknown>>(
  row: TRow
): CamelCaseRecord<TRow> {
  const result = {} as Record<string, unknown>;
  for (const [key, value] of Object.entries(row)) {
    result[toCamelKey(key)] = value;
  }
  return result as CamelCaseRecord<TRow>;
}

export function mapKeysToSnake<TObj extends Record<string, unknown>>(
  obj: TObj
): SnakeCaseRecord<TObj> {
  const result = {} as Record<string, unknown>;
  for (const [key, value] of Object.entries(obj)) {
    result[toSnakeKey(key)] = value;
  }
  return result as SnakeCaseRecord<TObj>;
}

export function mapRowsToCamel<TRow extends Record<string, unknown>>(
  rows: readonly TRow[] | null | undefined
): CamelCaseRecord<TRow>[] {
  return (rows ?? []).map(mapKeysToCamel);
}
