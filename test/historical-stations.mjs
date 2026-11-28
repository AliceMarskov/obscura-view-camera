// Fixed input data from earlier optical regressions, independent of the public scene catalogue.
import {initial} from '../src/optics.ts'

export const streetBounds={min:[-18500,-1550,-42000],max:[21000,21900,-2300]}
export function historicalRig(id){
  const values={
    architecture:{focal:90,circle:216,aperture:8,extension:90.38,pitch:19},
    'still-life':{focal:150,circle:180,aperture:5.6,extension:178.81},
    greenhouse:{focal:210,circle:295,aperture:8,extension:268.81},
  }
  if(!values[id])throw new RangeError(id)
  return {...initial(),...values[id]}
}
