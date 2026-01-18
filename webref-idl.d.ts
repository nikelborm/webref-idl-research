// https://github.com/microsoft/TypeScript-DOM-lib-generator/blob/main/src/build/webref/webref-idl.d.ts
// import type { IDLRootType } from 'webidl2'

declare module "@webref/idl" {
  interface IDLFile {
    text(): Promise<string>;
    parse(): Promise<import('webidl2').IDLRootType[]>
  }
  function listAll(): Promise<Record<string, IDLFile>>;
}
