export const extractValuesAtKeys = (node: unknown, keys: string[]): any[] =>
  Array.isArray(node)
    ? node.flatMap((e) => extractValuesAtKeys(e, keys))
    : typeof node === 'object' && node !== null
      ? Object.entries(node).flatMap(([key, value]) =>
          (keys.includes(key) ? [value] : []).concat(
            extractValuesAtKeys(value, keys),
          ),
        )
      : [];

export const extractTypes = (node: unknown): string[] =>
  extractValuesAtKeys(node, ['type']);

export const collectNodesOfCertainType = (
  node: unknown,
  targetTypes: string[],
): { type: string }[] =>
  Array.isArray(node)
    ? node.flatMap((e) => collectNodesOfCertainType(e, targetTypes))
    : typeof node === 'object' && node !== null
      ? ('type' in node &&
        typeof node.type === 'string' &&
        targetTypes.includes(node.type)
          ? [node as { type: string }]
          : []
        ).concat(collectNodesOfCertainType(Object.values(node), targetTypes))
      : [];

export const removeEntries = (
  node: unknown,
  shouldRemoveOptions: ((key: string, value: any) => boolean)[],
): any =>
  Array.isArray(node)
    ? node.map((e) => removeEntries(e, shouldRemoveOptions))
    : typeof node === 'object' && node !== null
      ? Object.fromEntries(
          Object.entries(node)
            .filter(([key, value]) =>
              shouldRemoveOptions.every(
                (shouldRemove) => !shouldRemove(key, value),
              ),
            )
            .map(([key, value]) => [
              key,
              removeEntries(value, shouldRemoveOptions),
            ]),
        )
      : node;

export const removeKeys = (node: unknown, keysToRemove: string[]): any =>
  removeEntries(node, [(key) => keysToRemove.includes(key)]);

export const removeEmptyDatas = (node: unknown): any =>
  removeEntries(node, [
    (key, value) => key === 'data' && Object.entries(value).length === 0,
  ]);

export const extractUniqueTypes = (node: unknown) => [
  ...new Set(extractTypes(node)),
];

export function toDeepStupidObject(obj: Record<string, any>, seen = new Map()) {
  // Return primitives as-is
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  // Handle circular references: if we've seen this object, return the existing clone
  if (seen.has(obj)) {
    return seen.get(obj);
  }

  // Create the null-prototype container (The "Stupid" Object)
  const result = Array.isArray(obj) ? [] : Object.create(null);

  // Register this object in our map before recursing
  seen.set(obj, result);

  if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      result[index] = toDeepStupidObject(item, seen);
    });
  } else {
    // Collect all properties from the object and its entire prototype chain
    let currentProto = obj;
    while (currentProto !== null && currentProto !== Object.prototype) {
      const keys = Object.getOwnPropertyNames(currentProto);

      for (const key of keys) {
        // Don't overwrite properties already found (closer to the instance)
        // and skip the constructor property
        if (!(key in result) && key !== 'constructor') {
          const value = obj[key];
          result[key] = toDeepStupidObject(value, seen);
        }
      }
      // Climb up to the next class/prototype
      currentProto = Object.getPrototypeOf(currentProto);
    }
  }

  return result;
}
