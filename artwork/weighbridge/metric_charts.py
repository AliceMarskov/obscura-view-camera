"""Metric film-detail charts; Blender local coordinates in metres."""
import numpy as np


def mesh_coordinates(mesh):
    xyz=np.empty((len(mesh.vertices),3),np.float32)
    mesh.vertices.foreach_get('co',xyz.ravel())
    indexes=np.empty(len(mesh.loops),np.int32)
    mesh.loops.foreach_get('vertex_index',indexes)
    return xyz,indexes


def scale_layout(obj,width,height):
    """Put the two elevation strips in separate rows with a clear mip border."""
    mesh=obj.data
    xyz,indexes=mesh_coordinates(mesh)
    local=xyz[indexes]
    faces=list(mesh.polygons)
    minimum,maximum=xyz[:,0].min(),xyz[:,0].max()
    extents=np.array([(xyz[f.vertices[:],0].min(),xyz[f.vertices[:],0].max()) for f in faces])
    # Split at the existing land between graduations. A cut crossing a UV
    # seam would interpolate across the full image on ordinary WebGL.
    candidates=np.unique(xyz[:,0])
    for mid in sorted(candidates,key=lambda x:abs(x-(minimum+maximum)/2)):
        if not np.any((extents[:,0]<mid)&(extents[:,1]>mid)):break
    if min(mid-minimum,maximum-mid)<.4*(maximum-minimum):
        raise ValueError('No central seam in engraved face')
    in_upper=extents.mean(axis=1)>mid
    bands=[(minimum,mid,xyz[:,2].min(),xyz[:,2].max(),0,height//2),
           (mid,maximum,xyz[:,2].min(),xyz[:,2].max(),height//2,height)]
    totals=np.array([f.loop_total for f in faces])
    mask=np.repeat(in_upper,totals)
    uv=np.empty((len(mesh.loops),2),np.float32)
    for side,(xmin,xmax,zmin,zmax,row0,row1) in enumerate(bands):
        use=mask==bool(side)
        uv[use,0]=(6.5+(local[use,0]-xmin)/(xmax-xmin)*(width-13))/width
        uv[use,1]=(row0+6.5+(local[use,2]-zmin)/(zmax-zmin)*(row1-row0-13))/height
    if not (np.isfinite(uv).all() and np.min(uv)>=0 and np.max(uv)<=1):
        raise ValueError('Invalid metric UV bounds in graduated face')
    layer=mesh.uv_layers.new(name='BakedRadiance')
    layer.data.foreach_set('uv',uv.ravel())
    return layer.name,uv


def raster_surface(obj,uv,width,height):
    """Interpolate the actual cut beds/walls in XYZ, including sub-mm depth."""
    mesh=obj.data
    mesh.calc_loop_triangles()
    xyz,indexes=mesh_coordinates(mesh)
    xy=uv*np.array([width,height])-.5
    points=np.zeros((height,width,3),np.float32)
    normals=np.zeros_like(points)
    for tri in mesh.loop_triangles:
        loops=np.asarray(tri.loops)
        corners=xy[loops]
        x0,y0=np.maximum(np.ceil(corners.min(axis=0)).astype(int),[0,0])
        x1,y1=np.minimum(np.floor(corners.max(axis=0)).astype(int)+1,[width,height])
        if x1<=x0 or y1<=y0:continue
        a,b,c=corners
        ab=b-a;ac=c-a
        det=ab[0]*ac[1]-ab[1]*ac[0]
        if abs(det)<1.e-8:continue
        dx=np.arange(x0,x1)[None,:]-a[0]
        dy=np.arange(y0,y1)[:,None]-a[1]
        u=(ac[1]*dx-ac[0]*dy)/det
        v=(ab[0]*dy-ab[1]*dx)/det
        inside=(u>=-1.e-6)&(v>=-1.e-6)&(u+v<=1.000001)
        p,q,r=xyz[indexes[loops]]
        points[y0:y1,x0:x1][inside]=p+u[inside,None]*(q-p)+v[inside,None]*(r-p)
        normals[y0:y1,x0:x1][inside]=tri.normal[:]
    return points,normals
