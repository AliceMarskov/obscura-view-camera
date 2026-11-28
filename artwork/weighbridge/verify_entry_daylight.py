"""Trace the solar disc from the material seam, window-bar shadow and floor spots.

blender -b office.blend --python-exit-code 1 -P verify_entry_daylight.py
"""
from collections import Counter
import math
import bpy
from mathutils import Vector

scene=bpy.context.scene
lights=[o for o in scene.objects if o.type=='LIGHT' and not o.hide_render]
assert len(lights)==1 and lights[0].data.type=='SUN'
assert all(not n.sun_disc for n in scene.world.node_tree.nodes if n.type=='TEX_SKY')
sun=lights[0];axis=(sun.matrix_world.to_3x3()@Vector((0,0,1))).normalized()
a=axis.cross(Vector((0,0,1))).normalized();b=axis.cross(a).normalized()
radius=math.tan(sun.data.angle/2);deps=bpy.context.evaluated_depsgraph_get()
assert scene.objects.get('Entry.fanlight.glass')
assert axis.dot(Vector((0,-1,0))) < -radius,'the passage fanlight is on the shaded side'


def visibility(point):
    hits=Counter()
    for i in range(61):
        r=radius*math.sqrt((i+.5)/61);theta=i*2.3999632297
        d=(axis+r*(math.cos(theta)*a+math.sin(theta)*b)).normalized()
        p=Vector(point)+Vector((0,0,.00012))
        for _ in range(20):
            hit,at,_,_,obj,_=scene.ray_cast(deps,p,d,distance=100)
            if not hit:hits['sun']+=1;break
            if obj.hide_render or obj.name in ('WB.window.clear.glass','Entry.clear.glass'):
                p=at+d*.00023
            else:
                hits[obj.name]+=1;break
    return hits


board=scene.objects['Edge-joined oak board']
for side in [-.02,.02]:
    start=board.matrix_world@Vector((side,-.23,.7855))
    result=visibility(start)
    print('Same board, across the material repeat',side,result)
    assert result['sun']>=58,'a brightness step at this position cannot be a cast shadow'

for x,expected in [(-.20,'sun'),(-.12,'WB.glass.putty.edges'),(-.03,'WB.window.painted.sash'),(.05,'sun')]:
    result=visibility((x,-.75,.786))
    print('Window-bar sample',x,result)
    assert result[expected]>=56
for x,z,expected,low,high in [(-.084,1.681,'Seat pan',59,61),(-.033,1.686,'sun',5,25),
                              (.011,1.690,'Chair leg and back stile.001',59,61),
                              (.050,1.693,'sun',48,61),(.124,1.700,'WB.window.painted.sash',49,61)]:
    result=visibility((x,-z,.0))
    print('Floor sample',x,z,result)
    assert low<=result[expected]<=high
