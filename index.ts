import './webref-idl.d.ts';
import { listAll } from '@webref/idl';
import {
  extractValuesAtKeys,
  collectNodesOfCertainType,
  removeKeys,
  toDeepStupidObject,
} from './toolkit.ts';
import { pipe } from 'effect';
import { inspect } from 'node:util';

const all = await listAll();
const midi = await all.webmidi?.parse();
const streams = await all['mediacapture-streams']?.parse();

if (!midi || !streams) throw new Error('standards not found');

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
      'extAttrs', // Secure Context; Exposed: Window, Worker
      'expression', // in case of defaults: {}, false, 0
    ]),
  // (node) => extractValuesAtKeys(node, ['expression']),
  // (node) => collectNodesOfCertainType(node, ['dictionary']),
  // (node) => removeKeys(node, ['members']),
);

console.log(inspect(filtered, { colors: true, depth: Infinity }));
