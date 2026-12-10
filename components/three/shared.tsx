"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type SceneState = { p: number; on: number };
export type SceneProps = { state: SceneState };

/** Studio-style lighting built in code (no HDR downloads). */
export function SceneEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <hemisphereLight args={["#ffffff", "#d9cfbf", 0.9]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6} color="#fff6ea" />
      <directionalLight position={[-8, 5, -6]} intensity={0.45} color="#cfe0f0" />
    </>
  );
}

/** 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT). */
export const SNOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

/** Round, soft point sprite fragment shader. Expects vColor and vAlpha varyings. */
export const POINT_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  vec2 c=gl_PointCoord-0.5; float d=length(c);
  if(d>0.5) discard;
  float a=smoothstep(0.5,0.32,d);
  gl_FragColor=vec4(vColor, vAlpha*a);
}`;

/** Deterministic pseudo-random so scenes look the same on every load. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Moves the camera towards a target position and look-at point with damping. */
const _look = new THREE.Vector3();
export function driveCamera(camera: THREE.Camera, pos: THREE.Vector3, look: THREE.Vector3, lerp = 0.12) {
  camera.position.lerp(pos, lerp);
  const cam = camera as THREE.PerspectiveCamera & { userData: { look?: THREE.Vector3 } };
  if (!cam.userData.look) cam.userData.look = look.clone();
  cam.userData.look.lerp(look, lerp);
  _look.copy(cam.userData.look);
  camera.lookAt(_look);
}

/** Snap the camera (used when a scene first becomes active, so it never sweeps across the world). */
export function snapCamera(camera: THREE.Camera, pos: THREE.Vector3, look: THREE.Vector3) {
  camera.position.copy(pos);
  const cam = camera as THREE.PerspectiveCamera & { userData: { look?: THREE.Vector3 } };
  cam.userData.look = look.clone();
  camera.lookAt(look);
}
