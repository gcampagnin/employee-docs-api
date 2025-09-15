declare module 'pg-promise' {
  export type IInitOptions = unknown;
  const init: (options?: IInitOptions) => (cn: unknown) => unknown;
  export default init;
}
