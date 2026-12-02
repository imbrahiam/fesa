/** Metro resolves an imported image to a numeric asset id, which `Image` accepts as its source. */
declare module '*.png' {
  const source: number;
  export default source;
}
