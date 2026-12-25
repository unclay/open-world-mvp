import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './store';
const keys=new Set<string>();
export default function Player() {
 const body=useRef<RapierRigidBody>(null), yaw=useRef(0), pitch=useRef(0.28), distance=useRef(7), jump=useRef(false);
 const {camera,gl}=useThree(); const setSpeed=useGameStore(s=>s.setSpeed);
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{keys.add(e.code);if(e.code==='Space'&&!e.repeat)jump.current=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();};
  const up=(e:KeyboardEvent)=>keys.delete(e.code); const context=(e:MouseEvent)=>e.preventDefault();
  let dragging=false,lastX=0,lastY=0;
  const pd=(e:PointerEvent)=>{if(e.button!==2)return;dragging=true;lastX=e.clientX;lastY=e.clientY;};
  const pm=(e:PointerEvent)=>{if(!dragging)return;yaw.current-=(e.clientX-lastX)*0.006;pitch.current=THREE.MathUtils.clamp(pitch.current+(e.clientY-lastY)*0.004,-0.15,0.85);lastX=e.clientX;lastY=e.clientY;};
  const pu=()=>dragging=false; const wheel=(e:WheelEvent)=>distance.current=THREE.MathUtils.clamp(distance.current+e.deltaY*0.008,3,13);
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);gl.domElement.addEventListener('contextmenu',context);gl.domElement.addEventListener('pointerdown',pd);window.addEventListener('pointermove',pm);window.addEventListener('pointerup',pu);gl.domElement.addEventListener('wheel',wheel,{passive:true});
  return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);gl.domElement.removeEventListener('contextmenu',context);gl.domElement.removeEventListener('pointerdown',pd);window.removeEventListener('pointermove',pm);window.removeEventListener('pointerup',pu);gl.domElement.removeEventListener('wheel',wheel);keys.clear();};
 },[gl]);
 useFrame((_,dt)=>{
  const rb=body.current;if(!rb)return;
  const f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
  const s=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  const input=new THREE.Vector2(s,f);if(input.lengthSq()>1)input.normalize();
  const cf=new THREE.Vector3(-Math.sin(yaw.current),0,-Math.cos(yaw.current)),cr=new THREE.Vector3(-cf.z,0,cf.x);
  const move=cf.multiplyScalar(input.y).add(cr.multiplyScalar(input.x));const max=keys.has('ShiftLeft')||keys.has('ShiftRight')?8:4.5;
  if(move.lengthSq()>0)move.normalize();
  const v=rb.linvel(),blend=1-Math.exp(-12*dt);
  rb.setLinvel({x:THREE.MathUtils.lerp(v.x,move.x*max,blend),y:v.y,z:THREE.MathUtils.lerp(v.z,move.z*max,blend)},true);
  if(jump.current){if(Math.abs(v.y)<0.12)rb.applyImpulse({x:0,y:5.2,z:0},true);jump.current=false;}
  setSpeed(Math.hypot(v.x,v.z));
  const p=rb.translation(),target=new THREE.Vector3(p.x,p.y+1.1,p.z),h=Math.cos(pitch.current)*distance.current;
  const desired=new THREE.Vector3(p.x+Math.sin(yaw.current)*h,p.y+2.2+Math.sin(pitch.current)*distance.current,p.z+Math.cos(yaw.current)*h);
  camera.position.lerp(desired,1-Math.exp(-7*dt));camera.lookAt(target);
 });
 return <RigidBody ref={body} position={[0,2,0]} colliders={false} lockRotations linearDamping={3} friction={1}>
  <CapsuleCollider args={[0.55,0.38]}/>
  <group><mesh position={[0,0.55,0]} castShadow><capsuleGeometry args={[0.38,0.75,6,12]}/><meshStandardMaterial color="#d5a36d" roughness={0.8}/></mesh>
  <mesh position={[0,1.35,0]} castShadow><sphereGeometry args={[0.3,16,16]}/><meshStandardMaterial color="#d9b18b" roughness={0.8}/></mesh>
  <mesh position={[0,1.38,0.27]}><boxGeometry args={[0.32,0.12,0.08]}/><meshStandardMaterial color="#263b42"/></mesh></group>
 </RigidBody>;
}