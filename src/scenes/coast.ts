import * as T from 'three'
import {createCoastStation} from './coast-station.ts'
import {createCoastLand,type SandReuse} from './coast-land.ts'
import type {SandSurvey} from './coast-sand-bake.ts'
import type {CoastRadiance} from '../coast-radiance.ts'
import {coastFramings} from './coast-framing.ts'
import {coastShelter} from './coast-shelter.ts'
import {coastSkyMap} from './coast-sky.ts'
import {strandDebris} from './coast-strand.ts'
import {marker} from './model.ts'

export type CoastOpening={sky?:T.Texture;grass?:T.Group;station?:T.Group;maps?:T.Texture[];radiance?:CoastRadiance|null}
export function coastStation(survey?:SandSurvey,retained?:SandReuse,opening?:CoastOpening){
  const group=new T.Group()
  group.name='Old Harbor · Atlantic coast'
  const sky=opening?.sky??coastSkyMap(),land=createCoastLand(sky,survey,retained,opening?.grass)
  if(opening)opening.maps=undefined
  group.add(land,opening?.station??createCoastStation(),coastShelter(),strandDebris(land))
  marker(group,'sphere',...coastFramings.long210.point)
  marker(group,'cylinder',897.5900,2163.9223,70.0362)
  marker(group,'arch',-5.6481,2002.2109,-2537.4384)
  return group
}
