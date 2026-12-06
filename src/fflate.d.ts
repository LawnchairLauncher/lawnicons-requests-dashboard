declare module 'fflate' {
  export type Zippable = {
    [path: string]: Uint8Array | Zippable;
  };

  export function strToU8(str: string): Uint8Array;

  export function zipSync(
    data: Zippable,
    opts?: { level?: number },
  ): Uint8Array;
}
