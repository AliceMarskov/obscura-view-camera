// Build the standalone inspection page from numerical results; no third-party runtime.
const {readFileSync,writeFileSync}=require('node:fs')
const data=JSON.parse(readFileSync('results.json','utf8'))
const {constants,stats,main,corners,ref,patent}=data
const layout=readFileSync('layout.html','utf8')
const html=layout.replace(/\[\[([^|\]\n]+)\|([^\]\n]+)\]\]/g,
  '<span lang="zh-CN">$1</span><span lang="en">$2</span>')
  .replace('__DATA__',()=>JSON.stringify({constants,stats,main,corners,ref,patent}).replaceAll('<','\\u003c'))
if(html.includes('[[移')||!html.includes('lang="en"'))throw Error('Missing translation')
writeFileSync('index.html',html)
console.log(Buffer.byteLength(html),'bytes')
