"""Compare irradiance at matched geometry only. Run in Blender after meter-runtime.mjs."""
import sys
from pathlib import Path
import json
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'weighbridge'))
from surface_radiance import read_pass

args=sys.argv[sys.argv.index('--')+1:]
verify='--check' in args
if verify: args.remove('--check')
root=Path(args[0]).resolve()
views=json.loads((root/'views.json').read_text())
luma=np.array([.2126,.7152,.0722])
for version in args[1:]:
    results={}
    for name,v in views.items():
        def cycles(k):
            return read_pass(root/(name+'-'+k+'-0001.exr'))
        def viewer(k):
            p=root/(version+'-'+name+'-'+k+'.f16')
            return np.fromfile(p,'<f2').astype(np.float32).reshape(v['height'],v['width'],4)[:,:,:3]
        web=viewer('Indirect')
        direct=viewer('Direct')
        sky=cycles('sky-DiffDir')
        bounce=cycles('sky-DiffInd')+cycles('sun-DiffInd')
        if name=='corner': no_sand=cycles('no-sand-DiffInd')
        ref=sky+bounce
        expected=cycles('sun-DiffDir')
        p=cycles('sky-Position')
        ids=cycles('sky-IndexOB')[:,:,0]
        n=cycles('sky-Normal')
        diff=np.linalg.norm(viewer('Position')-p,axis=-1)
        x,z,y=p.transpose(2,0,1)
        # Both buffers have origin at bottom left; suppress silhouette and
        # occlusion mismatches as well as near-zero reference values.
        matched=(diff<.012)&((ref@luma)>.018)&(ids>=1)
        cedar=(ids==2)
        west=(n[:,:,0]<-.80)&(x>-.05)&(x<.006)&(z<9.50)&(z>0)&(y<3.55)
        front=(n[:,:,1]<-.80)&(z>-.06)&(z<.01)&(x>0)&(x<7.05)
        inSun=(expected@luma)>.46
        shaded=(expected@luma)<.025
        post=(ids==3)&(x<.10)&(x>-.05)&(z>-.08)&(z<.09)&(y>.25)&(y<3.22)
        zones={'west':cedar&west,'front-lit':cedar&front&inSun,'front-shade':cedar&front&shaded,
           'post':post,'hood':(ids==3)&(n[:,:,2]<-.85)&(y>2.75)&(y<3.66)&(z<-.03),
           'door':(ids==4)&(y<2.95)&(x>.60)&(x<6.5),
           'tower':cedar&(x<-.65)&(y>1.0)&(y<6.9),
           'roof':cedar&(n[:,:,2]>.53)&(y>3.6),
           'sand-outside':(ids==1)&((x<-14.1)|(z>5.1)|(x>14.1)|(z< -23.1)),
           'sand-inside':(ids==1)&(x>-13.5)&(x<13.5)&(z>-22.5)&(z<4.5)}
        print(version,name,'matched',int(matched.sum()),'cedar',int((matched&cedar).sum()),flush=True)
        assert (matched&cedar).sum()>10000, 'Camera, mesh or buffer mismatch'
        results[name]={}
        for zone,selection in zones.items():
            take=selection&matched
            if take.sum()<60:continue
            mean=lambda a: np.mean(a[take],axis=0,dtype=np.float64)
            def stops(observed,oracle):
                ev=np.log2(np.maximum(observed[take]@luma,.0001)/np.maximum(oracle[take]@luma,.0001))
                return [float(np.median(ev)),float(np.median(abs(ev))),float(np.percentile(abs(ev),90))]
            m=stops(web,ref)
            total=stops(web+direct,ref+expected)
            result={'points':int(take.sum()),'indirect_ev':m,'total_ev':total,'sky':mean(sky).tolist(),'bounce':mean(bounce).tolist(),'cycles':mean(ref).tolist(),'viewer':mean(web).tolist(),'direct_cycles':mean(expected).tolist(),'direct_viewer':mean(direct).tolist()}
            if name=='corner' and not zone.startswith('sand'):
                result['sand_fraction']=float((mean(bounce-no_sand)@luma)/(mean(ref)@luma))
            results[name][zone]=result
            print('%14s %6d %+.2f %.2f %.2f   total %+.2f %.2f   daylight %.3f vs %.3f'%(zone,take.sum(),*m,*total[:2],mean(web)@luma,mean(ref)@luma),flush=True)
    (root/(version+'-check.json')).write_text(json.dumps(results,indent=2))
    if verify:
        # Compare median absolute differences in EV. The fine chart and
        # the reduced fallback have different footprints and tolerances.
        for spot in ['corner','moved']:
            for area in ['west','front-lit','front-shade','post','door','hood']:
                m=results[spot][area]
                assert m['points']>5000,(spot,area,'not enough valid receivers')
                assert m['indirect_ev'][1]<.20,(spot,area,m['indirect_ev'])
                assert m['total_ev'][1]<.22,(spot,area,m['total_ev'])
        for spot in ['normal','wide']:
            for area in ['tower','roof','sand-outside','sand-inside']:
                m=results[spot][area]
                assert m['indirect_ev'][1]<.35,(spot,area,m['indirect_ev'])
        assert results['corner']['hood']['sand_fraction']>results['corner']['front-lit']['sand_fraction']>0
