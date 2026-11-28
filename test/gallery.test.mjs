import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {skylightGallery} from '../src/scenes/gallery.ts'
import {stationRig,swapLens} from '../src/equipment.ts'
import {galleryLayout} from '../src/scenes/gallery-layout.ts'
import {galleryFramings} from '../src/scenes/gallery-framing.ts'
import {gallerySun} from '../src/gallery-light.ts'
import {frames,project,sub} from '../src/optics.ts'
import {filmToScreen,filmWindow,focusFeedback} from '../src/focus-feedback.ts'
import {ProbeSurfaces} from '../src/probe-surfaces.ts'

const group=skylightGallery()
const surfaces=new ProbeSurfaces(group)
test('three gallery stations focus visible architecture; changing only the lens preserves the viewpoint',()=>{
  for(const [id,framing] of Object.entries(galleryFramings)){
    const rig=stationRig(galleryFramings,id),{lens}=frames(rig)
    const hit=surfaces.pick(lens.o,sub(framing.point,lens.o))
    assert.ok(hit&&Math.hypot(...sub(hit,framing.point))<1,id+' physical surface')
    const result=focusFeedback(rig,framing.point)
    assert.ok(result.inFrame&&result.covered&&result.diameter<.01,id+' film focus')
    assert.deepEqual(frames(swapLens(rig,'long210')).lens,lens)
  }
})

test('150 mm reference perspective holds the pier vertical and separates the bench, doorway and screen',()=>{
  const rig=stationRig(galleryFramings,'standard150'),{lens,film}=frames(rig)
  const at=p=>filmToScreen(filmWindow(rig,1),project(p,lens,film))
  // Relative film positions measured on the 4×5 scouting frame.
  for(const [xyz,x,y] of [
    [[0,galleryLayout.spring,0],.519,.591],[[0,0,0],.519,.826],
    [[-4990,500,830],.174,.793],[[2880,2520,2460],.739,.610],
    [[2090,2640,-3400],.622,.625]
  ]){
    const actual=at(xyz)
    assert.ok(Math.abs(actual.x-x)<.025&&Math.abs(actual.y-y)<.025,`${xyz}: ${JSON.stringify(actual)}`)
  }
  assert.ok(Math.abs(at([0,0,0]).x-at([0,galleryLayout.spring,0]).x)<1e-9)
})

test('the solar ray at the screen crosses clear glass; the equivalent left-bay ray strikes a diffuser',()=>{
  const panes=[]
  group.traverse(o=>{if(o.name.startsWith('gallery.glazing.'))panes.push(o)})
  for(const [bay,diffuse,x,z] of [[1,false,0,2464],[0,true,0,1]]){
    const axis=galleryLayout.bays[bay].axis
    const pane=panes.find(p=>p.name==='gallery.glazing.'+axis)
    const glassY=pane.geometry.getAttribute('position').getY(0),y=1300
    const origin=new Vector3(axis+x-(glassY-y)*gallerySun.x/gallerySun.y,y,z)
    const hits=new Raycaster(origin,gallerySun).intersectObjects(panes,false)
    assert.ok(hits.length,'each ray must meet a roof pane')
    assert.equal(hits[0].object.castShadow,diffuse)
    if(!diffuse){
      assert.ok(origin.x>=galleryLayout.partition.left&&origin.x<=galleryLayout.partition.right)
      const shadows=[]
      group.traverse(o=>{if(o.isMesh&&o.castShadow)shadows.push(o)})
      assert.equal(new Raycaster(origin,gallerySun,.5,hits[0].distance).intersectObjects(shadows,false).length,0)
    }
  }
})
