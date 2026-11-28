declare module 'meshoptimizer/meshopt_decoder_reference.js' {
  type Native = typeof import('meshoptimizer/meshopt_decoder.module.js').MeshoptDecoder
  export const MeshoptDecoder: Omit<Native,'useWorkers'|'decodeGltfBufferAsync'>
}
