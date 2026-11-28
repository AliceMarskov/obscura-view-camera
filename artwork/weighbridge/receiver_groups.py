"""Surface ownership and material frames shared by both Cycles office exporters."""
import bpy
from foundry_bake import CASTINGS


def category(scene,obj):
    n=obj.name
    detail=obj.get('detail_receiver')
    if detail in ('threads','ticket-ink'):return 'fine'
    if detail in ('cloth','sill','ticket','paper-stock'):return detail
    if detail:raise ValueError('Unknown detail receiver '+str(detail))
    if n=='WB.window.clear.glass':
        return 'window'
    if n.startswith(('WB.wall.','Study.rear.')) and n!='WB.wall.ceiling':
        return 'wall-finish'
    if n.startswith(('Study.vestibule','Study.skirting','Study.door.lining')):return 'room'
    if n.startswith('Study.door.'):return 'door'
    if n.startswith(('Edge-joined oak board','Desk edge bead')) and scene.objects.get('Study.camera.desk'):
        return 'desktop'
    if n.startswith('WB.store.brick.'):
        return 'facade'
    if n in ('WB.store.front.masonry','WB.yard.boundary.masonry'):
        return 'mortar'
    if n=='Hand-cut graduation face':
        return 'scale'
    if n.startswith(CASTINGS):
        return 'foundry'
    if n.startswith(('Maker mark','Plate rivet')):
        return 'inscription'
    if n.startswith(('Poise cheek','Sliding poise bridge','Sliding poise toe')):
        return 'poise'
    if n.startswith(('WB.store.joint.','WB.store.slate.courses.', 'WB.yard.verge.',
                     'WB.weighdeck.lozenge','WB.sill.worn','WB.weighdeck.countersunk.')):
        return 'fine'
    if n.startswith(('WB.wall.','WB.floor.','WB.room.','WB.sill.','WB.window.','WB.glass.')):
        return 'room'
    if n.startswith('WB.'):
        return 'yard'
    return 'fittings' if obj.type=='MESH' and len(obj.data.polygons)<160 else 'fine'

def keep_object_coordinates(scene,obj,materials,anchors):
    # Joining different fittings into one draw call otherwise moves their
    # timber grain and hand wear. Anchor explicit Object coordinates to the
    # same frame used by each original material evaluation.
    for slot in obj.material_slots:
        original=slot.material
        if not original or not original.use_nodes:continue
        if not any(n.type=='TEX_COORD' and not n.object and n.outputs['Object'].is_linked
                   for n in original.node_tree.nodes):continue
        signature=tuple(x for row in obj.matrix_world for x in row)
        key=(original.name,signature)
        if key not in materials:
            if signature not in anchors:
                anchor=bpy.data.objects.new('Baked object coordinates',None)
                scene.collection.objects.link(anchor);anchor.matrix_world=obj.matrix_world.copy()
                anchors[signature]=anchor
            mat=original.copy()
            for node in mat.node_tree.nodes:
                if node.type=='TEX_COORD' and not node.object and node.outputs['Object'].is_linked:
                    node.object=anchors[signature]
            materials[key]=mat
        slot.material=materials[key]
