import {gzipSync,gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'

// The Windows build host occasionally rejected identical valid streams
// in native zlib. Use the same portable codec as the offline fallback.
// fflate decodes the payload but does not verify the gzip trailer. Check
// CRC-32 (RFC 1952) and ISIZE independently before comparing the source.
const table=Uint32Array.from({length:256},(_,n)=>{
  for(let bit=0;bit<8;bit++)n=(n>>>1)^((n&1)?0xedb88320:0)
  return n
})
function checksum(bytes){
  let value=0xffffffff
  for(let i=0;i<bytes.length;i++)value=(value>>>8)^table[(value^bytes[i])&255]
  return (value^0xffffffff)>>>0
}
export function expandMember(bytes){
  if(bytes.length<18||bytes[0]!==31||bytes[1]!==139||bytes[2]!==8||bytes[3]!==0)
    throw Error('Unexpected offline gzip header')
  const raw=Buffer.from(gunzipSync(bytes))
  if(bytes.readUInt32LE(bytes.length-4)!==raw.length||
      bytes.readUInt32LE(bytes.length-8)!==checksum(raw))throw Error('Incorrect offline gzip trailer')
  return raw
}
export function compressMember(raw){
  const packed=Buffer.from(gzipSync(raw,{level:9,mtime:0}))
  if(!expandMember(packed).equals(raw))throw Error('Offline gzip round-trip failed')
  return packed
}
