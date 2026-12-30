/* the real craft */
var real=null;/* false once the file has failed */
async function loadReal(){try{const b=await(await fetch(url('ski.glb'))).arrayBuffer(),g=await new Promise((y,n)=>new T.GLTFLoader().parse(b,'',y,n));real={o:g.scene,bone:null,base:null};
 g.scene.traverse(o=>{if(/Steering_Wheel/.test(o.name)&&o.isBone)real.bone=o;if(/Keys_Bone/.test(o.name)&&o.isBone)real.key=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=o.receiveShadow=true;const m=o.material;if(/Registration/.test(m.name))o.visible=false;if(/Base/.test(m.name))real.base=m;for(const q of['map','metalnessMap','roughnessMap'])if(m[q]){m[q].anisotropy=8;if(q==='map')m[q].colorSpace=T.SRGBColorSpace}m.envMapIntensity=.8}});
 if(real.bone)real.q0=real.bone.quaternion.clone();const im=real.base.map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0);real.src=c.getContext('2d').getImageData(0,0,c.width,c.height);real.cv=c;
 useOwn(g.scene,1);tint();$('mcred').textContent='Watercraft: "2012 Sea-Doo GTI SE 130" by BoatUS Foundation, sketchfab.com, CC BY 4.0, recoloured and scaled.'}catch(e){real=false;console.warn('craft',e)}}
function tint(){if(!real)return;const o=real.base.map;real.base.map=tintTex(CI===3?'#c4161c':COL[CI][1]);if(o?.isCanvasTexture)o.dispose();real.base.needsUpdate=true}
function tintTex(hex){const s=real.src,d=new ImageData(new Uint8ClampedArray(s.data),s.width,s.height),h=new T.Color(hex).convertLinearToSRGB(),a=d.data;const R0=h.r*255,G0=h.g*255,B0=h.b*255;
 for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],w=cl((r-Math.max(g,b)*1.35)/40);if(w>0){const v=r/190,x=Math.max(0,Math.min(g,b))*.35;a[i]=mix(r,R0*v+x,w);a[i+1]=mix(g,G0*v+x,w);a[i+2]=mix(b,B0*v+x,w)}}
 const cv=document.createElement('canvas');cv.width=s.width;cv.height=s.height;cv.getContext('2d').putImageData(d,0,0);const t=new T.CanvasTexture(cv);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
loadReal();
