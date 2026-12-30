import * as T from './vendor.js';
import {LineSegments2} from './vendor.js';
import {LineSegmentsGeometry} from './vendor.js';
import {LineMaterial} from './vendor.js';
// Review-only look on the exact same meshes, cameras and cast. No saved material or GLB edits.
export function storybookLight(renderer,key,{dynamic=false,sun=[-3.8,6,4.8]}={}){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=dynamic;renderer.shadowMap.needsUpdate=true;
  key.position.set(...sun);key.castShadow=true;key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-5.9,right:5.9,top:5.9,bottom:-5.9,near:.45,far:17});
  key.shadow.normalBias=.024;key.shadow.bias=-.00019;key.shadow.radius=2.2;
}
export function applyBedsideToon(stage,refined=false,storybook=false,strataFinish=false,sceneLook=null){
  const edited=new Map();
  stage.traverse(o=>{
    if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;
    if(storybook){o.castShadow=!/Channel|Growth|Grass/.test(o.name);o.receiveShadow=true;}
    const base=o.material;
    const rockFinish=strataFinish&&o.name.startsWith('Beshalach_Craggy_Rock_Base');
    const cacheId=rockFinish?'cliff_'+base.uuid:base.uuid;
    if(!edited.has(cacheId)){
      const mat=base.clone();mat.name=`${mat.name} (warm cel review)`;
      mat.onBeforeCompile=sh=>{
        if(storybook){
          if(sceneLook){sh.uniforms.beshalachSceneTint=sceneLook.tint;sh.uniforms.beshalachSceneMix=sceneLook.mix;
            sh.fragmentShader='uniform vec3 beshalachSceneTint;\nuniform float beshalachSceneMix;\n'+sh.fragmentShader;
          }
          if(rockFinish){
            sh.vertexShader='varying vec3 strataLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrataLocal = position;');
            sh.fragmentShader='varying vec3 strataLocal;\n'+sh.fragmentShader;
          }
          sh.fragmentShader=sh.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>');
          sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 painted=diffuseColor.rgb;
            ${rockFinish?`vec3 st=strataLocal;
            float seam=st.y+.10*st.x+.09*st.z+.035*sin(st.x*5.+st.z*7.);
            float striationA=smoothstep(.86,1.,sin(seam*18.));
            float striationB=smoothstep(.70,1.,sin(seam*28.+.9));
            painted*=1.-.092*striationA+.051*striationB;`:''}
            float gray=dot(painted,vec3(.2126,.7152,.0722));
            painted=max(vec3(0.),mix(vec3(gray),painted,1.16));
            vec3 sun=normalize((viewMatrix * vec4(${strataFinish?'-.663,.575,.478':'-.423,.668,.535'},0.)).xyz);
            float nl=clamp(dot(normal,sun),0.,1.);
            float visibleSun=getShadowMask();
            float step1=smoothstep(.14,.23,nl), step2=smoothstep(.42,.52,nl), step3=smoothstep(.71,.83,nl);
            vec3 dark=painted*vec3(${strataFinish?'.39,.47,.72':'.44,.50,.66'});
            vec3 middle=painted*vec3(.78,.76,.80);
            vec3 warm=painted*vec3(${strataFinish?'1.36,1.13,.87':'1.20,1.09,.95'});
            vec3 lit=mix(mix(mix(dark,middle,step1),warm,step2),warm*1.22,step3);
            vec3 shape=mix(mix(dark,middle,.38),lit,.27+.73*visibleSun);
            ${strataFinish?`vec3 rim=normalize((viewMatrix * vec4(.56,.27,-.78,0.)).xyz);
            float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.8);
            shape+=vec3(.059,.087,.16)*edge*smoothstep(.05,.74,dot(normal,rim));`:''}
            ${sceneLook?`outgoingLight=mix(outgoingLight,shape*beshalachSceneTint,beshalachSceneMix);`:`outgoingLight=mix(outgoingLight,shape,.9);`}
            #include <opaque_fragment>`);
          return;
        }
        sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
          // Warm cel ramp applied to the normal's facing, while retaining a little ambient and painted texture.
          vec3 celLight = normalize((viewMatrix * vec4(-0.48,0.81,0.51,0.0)).xyz);
          float celDot = max(0.0,dot(normal,celLight));
          float band = ${refined?'0.67 + 0.30*smoothstep(0.17,0.29,celDot) + 0.34*smoothstep(0.40,0.55,celDot) + 0.34*smoothstep(0.67,0.81,celDot)':'0.56 + 0.37*smoothstep(0.20,0.24,celDot) + 0.38*smoothstep(0.46,0.51,celDot) + 0.40*smoothstep(0.72,0.78,celDot)'};
          vec3 celWarm = mix(vec3(1.01,0.91,0.84),vec3(1.16,1.04,0.90),celDot);
          outgoingLight = mix(outgoingLight, diffuseColor.rgb*band*celWarm,${refined?'0.73':'0.83'});
          #include <opaque_fragment>`);
      };
      mat.customProgramCacheKey=()=> (sceneLook?'beshalach-scene-light-':'')+(strataFinish?(rockFinish?'ok-storybook-strata-rock-v1':'ok-storybook-strata-v1'):storybook?'ok-storybook-cel-v1':refined?'vayechi-bedside-soft-form-cel-v2':'vayechi-bedside-warm-cel-review-v1');edited.set(cacheId,mat);
    }
    o.material=edited.get(cacheId);
  });
  // Outlines on the major removable dressing, not every seam between rows of tiles.
  for(const name of ['Low_Couch_And_Teal_Linen_Scenery_Proxy','Family_Plain_Woven_Mat','Reuse_Terracotta_Jar']){
    const group=stage.getObjectByName('Set_01_Egypt_Family_House');const hits=[];
    group?.traverse(x=>{if(x.isMesh&&x.name.startsWith(name))hits.push(x)});
    for(const o of hits){
      const geo=new T.EdgesGeometry(o.geometry,name.startsWith('Reuse')?65:refined?63:48);
      const mat=new LineMaterial({color:0x553733,linewidth:name.includes('Couch')?1.3:1.05,transparent:true,opacity:name.includes('Couch')?.55:.52,depthTest:true,depthWrite:false});
      const l=new LineSegments2(new LineSegmentsGeometry().setPositions(geo.attributes.position.array),mat);l.name='WarmCelReview_Edge';l.renderOrder=3;o.add(l);
    }
  }
  if(refined)return; // old manually squared frame lines do not follow the new plaster surface
  const ink=new LineMaterial({color:0x523631,linewidth:1.55,transparent:true,opacity:.73,depthTest:true,depthWrite:false});
  const outline=[
    // Front inner edge of the caps, and the main door beam/post edges above the plaster.
    -.12,.962,.706, 2.81,.962,.706,
    .003,.962,.70, .003,.962,1.84,
    1.995,1.039,.893, 2.719,1.039,.893,
    1.995,.956,.893, 2.719,.956,.893,
    2.018,.249,.882, 2.018,.958,.882,
    2.692,.249,.882, 2.692,.958,.882,
  ];
  const l=new LineSegments2(new LineSegmentsGeometry().setPositions(outline),ink);l.name='WarmCelReview_Architecture';l.renderOrder=4;stage.add(l);
}
