import './webref-idl.d.ts';
import { listAll } from '@webref/idl';
import {
  collectNodesOfCertainType,
  extractTypes,
  extractUniqueTypes,
  extractValuesAtKeys,
  removeEmptyDatas,
  removeEntries,
  removeKeys,
} from './toolkit.ts';
import { pipe } from 'effect';
import { inspect } from 'node:util';

const all = await listAll();
const midi = await all.webmidi?.parse();
const streams = await all['mediacapture-streams']?.parse();

if (!midi || !streams) throw new Error('standards not found');

function toDeepStupidObject(obj, seen = new Map()) {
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

const filtered = pipe(
  midi,
  toDeepStupidObject,
  (node) =>
    removeKeys(node, [
      'source',
      'this',
      'validate',
      'write',
      'toJSON',
      'tokens',
      'parent',
      'extAttrs',
      'expression',
    ]),
  // (node) => extractValuesAtKeys(node, ['subtype']),
);

console.log(inspect(filtered, { colors: true, depth: Infinity }));
