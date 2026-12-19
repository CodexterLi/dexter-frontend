/**
 * camelCase ↔ snake_case 转换工具
 *
 * 前端使用 camelCase，后端 (FastAPI) 使用 snake_case。
 * 请求时把对象 key 转成 snake_case，响应时转回 camelCase。
 * 递归处理嵌套对象与数组，保留非普通对象 (Date / File 等) 原样。
 */

function snakeKey(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

function camelKey(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function convertKeys<T>(input: T, transform: (key: string) => string): T {
  if (Array.isArray(input)) {
    return input.map((item) => convertKeys(item, transform)) as unknown as T;
  }
  if (isPlainObject(input)) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input)) {
      result[transform(key)] = convertKeys(value, transform);
    }
    return result as T;
  }
  return input;
}

export function toSnakeCase<T>(input: T): T {
  return convertKeys(input, snakeKey);
}

export function toCamelCase<T>(input: T): T {
  return convertKeys(input, camelKey);
}
