# Native Exodus stages

Vaera and Bo are enabled. Shemot remains in private testing pending clearance for the runtime files. Keep stage 13 disabled until the model, caption sequence and sprite catalog are installed together.

The December 28 delivery supplied held views, island meshes and workshop cast. The captioned sequence gives each aliyah 60 seconds. Seven minutes per parsha is provisional until narration arrives. The recordings for stages 10–12 stay on their original audio clocks. No soundtrack or narration was supplied for stages 13–15.

## Adding or revising a scene

1. Verify the delivery ZIP and internal manifest. Use the island bytes from the current rehearsal, its sectors, cast and held shots. Exclude standalone viewers, superseded work, raw masters and QA material. Check the reference against the native aliyah. Shemot 5:1 belongs at the start of aliyah 7. Aliyah 5 continues the mission at Horeb.
2. Under public/olam-katan/stage/exodus, the numbered GLB and JSON are paired. Edit the relevant frame in story order. Keep the id unique, the set matched to a slice, the camera overrides and actor offsets local. A panel may omit its set. Keep Bo's text panels and restore the crops before repeating the locust sequence. Keep the bush, sandals and flock in the Horeb set.
3. Use the matching shots module to place actors and props. Its ground raycasts run before rotation. The adapter turns the whole set, including the cast. It borrows the existing renderer and camera and restores the study view on exit. Keep assets lazy. Add any new id to native-stage.js, installed.js and the playback range together.
4. Once approved audio exists, supply a media src and measured duration instead of captioned mode. Replace equal scene spans with measured cues before enabling audio. Check every boundary and the last caption.
5. Run node --test tests/olam*.mjs and node scripts/olam-island/ledger.mjs. Build and test the atlas at desktop and phone widths. Start without URL switches. Verify play, pause, seek, resume, Escape, natural end and neighboring miniatures. Keep issue 7 open for narration and physical device checks.

The shared vendor module uses Three.js 0.174.0 and esbuild 0.25.12. The Three.js license is in the parent stage directory. Rebuild from the exports below with esbuild entry.js --bundle --format=esm --minify --outfile=vendor.js.

```js
export {AdditiveBlending,Box3,BufferAttribute,CanvasTexture,CatmullRomCurve3,CircleGeometry,Color,CylinderGeometry,DoubleSide,EdgesGeometry,Group,IcosahedronGeometry,InstancedMesh,LinearMipmapLinearFilter,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PCFShadowMap,PlaneGeometry,PointLight,Quaternion,Raycaster,SRGBColorSpace,SphereGeometry,TextureLoader,TubeGeometry,Vector3,DirectionalLight,HemisphereLight} from 'three';
export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {LineMaterial} from 'three/addons/lines/LineMaterial.js';
export {LineSegments2} from 'three/addons/lines/LineSegments2.js';
export {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
export {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
```
