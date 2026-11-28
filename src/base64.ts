export function decodeBase64(text:string):Uint8Array<ArrayBuffer>{
  const bytes=Uint8Array as typeof Uint8Array & {fromBase64?:(s:string)=>Uint8Array<ArrayBuffer>}
  if(bytes.fromBase64)return bytes.fromBase64(text)
  const characters=atob(text),decoded=new Uint8Array(characters.length)
  for(let i=0;i<characters.length;i++)decoded[i]=characters.charCodeAt(i)
  return decoded
}
