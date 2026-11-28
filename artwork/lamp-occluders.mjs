import {Vector3} from 'three'

// Offline visibility of a segment from a subject to a point on its window.
// Vertices are transformed once. Queries reuse the traversal stack and assume
// a normalized direction so that maxDistance is measured in workshop mm.
export function lampOccluders(subject,accept=()=>true){
  subject.updateWorldMatrix(true,true)
  const triangles=[],glass=[],p=new Vector3()
  subject.traverseVisible(object=>{
    if(!object.isMesh||!accept(object))return
    const position=object.geometry.getAttribute('position')
    if(!position)return
    const vertices=new Float64Array(position.count*3)
    for(let i=0;i<position.count;i++)
      p.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld).toArray(vertices,3*i)
    const index=object.geometry.index
    const count=index?index.count:position.count
    const groups=Array.isArray(object.material)?object.geometry.groups:[{start:0,count,materialIndex:0}]
    for(const group of groups){
      const material=Array.isArray(object.material)?object.material[group.materialIndex]:object.material
      if(!material?.visible)continue
      let glazing=-1
      if(material.transmission>0){
        const {r,g,b}=material.attenuationColor
        const ratio=Number.isFinite(material.attenuationDistance)&&material.attenuationDistance>0
          ? material.thickness/material.attenuationDistance : 0
        // This is a white-light visibility bake. Each transmission coefficient
        // includes the effective path through both walls of this glass shell.
        const attenuation=.2126*r**ratio+.7152*g**ratio+.0722*b**ratio
        const f0=((material.ior-1)/(material.ior+1))**2
        glazing=glass.push({through:material.transmission*attenuation,f0})-1
      }else if(material.transparent&&material.opacity<1){
        if(material.opacity<=0)continue
        glazing=glass.push({through:1-material.opacity,f0:0})-1
      }
      for(let j=group.start;j+2<Math.min(group.start+group.count,count);j+=3){
        const a=3*(index?index.getX(j):j),b=3*(index?index.getX(j+1):j+1),c=3*(index?index.getX(j+2):j+2)
        const ax=vertices[a],ay=vertices[a+1],az=vertices[a+2]
        const bx=vertices[b],by=vertices[b+1],bz=vertices[b+2],cx=vertices[c],cy=vertices[c+1],cz=vertices[c+2]
        const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az
        const doubleArea=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)
        if(doubleArea<1e-10)continue
        triangles.push({edges:[ax,ay,az,ux,uy,uz,vx,vy,vz,1/doubleArea],glazing,
          lo:[Math.min(ax,bx,cx),Math.min(ay,by,cy),Math.min(az,bz,cz)],
          hi:[Math.max(ax,bx,cx),Math.max(ay,by,cy),Math.max(az,bz,cz)],
          center:[(ax+bx+cx)/3,(ay+by+cy)/3,(az+bz+cz)/3]})
      }
    }
  })
  const order=Uint32Array.from(triangles.keys()),nodes=[]
  function split(start,end){
    const node={xmin:Infinity,ymin:Infinity,zmin:Infinity,xmax:-Infinity,ymax:-Infinity,zmax:-Infinity,start,end,left:0,right:0}
    const id=nodes.push(node)-1
    for(let i=start;i<end;i++){
      const {lo,hi}=triangles[order[i]]
      node.xmin=Math.min(node.xmin,lo[0]);node.xmax=Math.max(node.xmax,hi[0])
      node.ymin=Math.min(node.ymin,lo[1]);node.ymax=Math.max(node.ymax,hi[1])
      node.zmin=Math.min(node.zmin,lo[2]);node.zmax=Math.max(node.zmax,hi[2])
    }
    if(end-start>12){
      const size=[node.xmax-node.xmin,node.ymax-node.ymin,node.zmax-node.zmin]
      const axis=size.indexOf(Math.max(...size)),mid=(start+end)>>>1
      order.subarray(start,end).sort((a,b)=>triangles[a].center[axis]-triangles[b].center[axis])
      node.left=split(start,mid);node.right=split(mid,end)
    }
    return id
  }
  if(order.length)split(0,order.length)
  const edges=new Float64Array(order.length*10),media=new Int32Array(order.length)
  for(let i=0;i<order.length;i++){
    const t=triangles[order[i]]
    edges.set(t.edges,i*10);media[i]=t.glazing
  }
  const stack=new Int32Array(nodes.length),seen=new Uint32Array(glass.length)
  const firstDepth=new Float64Array(glass.length),transmit=new Float64Array(glass.length)
  let serial=0
  function visibility(ox,oy,oz,dx,dy,dz,maxDistance){
    if(!nodes.length||!(maxDistance>0))return 1
    serial=(serial+1)>>>0
    if(!serial){seen.fill(0);serial=1}
    const ix=1/(dx||1e-30),iy=1/(dy||1e-30),iz=1/(dz||1e-30)
    let top=1,glassHit=false
    stack[0]=0
    while(top){
      const n=nodes[stack[--top]]
      const a=(n.xmin-ox)*ix,b=(n.xmax-ox)*ix,c=(n.ymin-oy)*iy,d=(n.ymax-oy)*iy
      const e=(n.zmin-oz)*iz,f=(n.zmax-oz)*iz
      const near=Math.max(0,Math.min(a,b),Math.min(c,d),Math.min(e,f))
      if(near>Math.min(maxDistance,Math.max(a,b),Math.max(c,d),Math.max(e,f)))continue
      if(n.left){stack[top++]=n.left;stack[top++]=n.right;continue}
      for(let i=n.start;i<n.end;i++){
        const t=i*10,ux=edges[t+3],uy=edges[t+4],uz=edges[t+5],vx=edges[t+6],vy=edges[t+7],vz=edges[t+8]
        const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,det=ux*px+uy*py+uz*pz
        if(Math.abs(det)<1e-12)continue
        const inv=1/det,tx=ox-edges[t],ty=oy-edges[t+1],tz=oz-edges[t+2]
        const u=(tx*px+ty*py+tz*pz)*inv
        if(u<0||u>1)continue
        const qx=ty*uz-tz*uy,qy=tz*ux-tx*uz,qz=tx*uy-ty*ux
        const v=(dx*qx+dy*qy+dz*qz)*inv
        if(v<0||u+v>1)continue
        const depth=(vx*qx+vy*qy+vz*qz)*inv
        if(depth<=1e-6||depth>=maxDistance)continue
        const m=media[i]
        if(m<0)return 0
        if(seen[m]===serial&&firstDepth[m]<=depth)continue
        glassHit=true;seen[m]=serial;firstDepth[m]=depth
        const cosine=Math.min(1,Math.abs(det)*edges[t+9])
        const {f0,through}=glass[m],fresnel=f0+(1-f0)*(1-cosine)**5
        transmit[m]=through*(1-fresnel)**2
      }
    }
    let light=1
    if(glassHit)for(let m=0;m<glass.length;m++)if(seen[m]===serial)light*=transmit[m]
    return light
  }
  return {visibility}
}
