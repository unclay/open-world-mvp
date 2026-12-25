import { Suspense, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader, Sky } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import World from './World';
import Player from './Player';
import { useGameStore } from './store';

function Hud() {
 const speed = useGameStore(s => s.speed);
 return <div className="hud">
  <div className="brand">OPEN WORLD <span>／ PROTOTYPE</span></div>
  <div className="help desktop-help">WASD 移动 · Shift 奔跑 · Space 跳跃 · 右键拖动旋转 · 滚轮缩放</div>
  <div className="help mobile-help">左侧摇杆移动 · 右侧滑动旋转视角</div>
  <div className="status">速度 <b>{speed.toFixed(1)}</b></div>
 </div>;
}
function TouchControls() {
 const [stick, setStick] = useState({x:0,y:0});
 const setMove = useGameStore(s => s.setTouchMove);
 const setRun = useGameStore(s => s.setTouchRun);
 const setJump = useGameStore(s => s.setTouchJump);
 const updateStick = (e: ReactPointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  const radius = rect.width * 0.34;
  const length = Math.hypot(dx,dy);
  const scale = length > radius ? radius / length : 1;
  const x = dx * scale / radius;
  const y = -dy * scale / radius;
  setStick({x:x * radius,y:-y * radius});
  setMove(x,y);
 };
 const releaseStick = () => { setStick({x:0,y:0}); setMove(0,0); };
 return <div className="touch-controls">
  <div className="joystick-zone" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);updateStick(e);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))updateStick(e);}} onPointerUp={releaseStick} onPointerCancel={releaseStick}>
   <div className="joystick-base"><div className="joystick-knob" style={{transform:'translate('+stick.x+'px,'+stick.y+'px)'}}/></div>
  </div>
  <div className="action-buttons">
   <button className="action-button run-button" onPointerDown={e=>{e.preventDefault();setRun(true);}} onPointerUp={()=>setRun(false)} onPointerCancel={()=>setRun(false)} onLostPointerCapture={()=>setRun(false)}>跑</button>
   <button className="action-button jump-button" onPointerDown={e=>{e.preventDefault();setJump(true);}} onPointerUp={()=>setJump(false)} onPointerCancel={()=>setJump(false)} onLostPointerCapture={()=>setJump(false)}>跳</button>
  </div>
 </div>;
}
export default function App() {
 return <>
  <Canvas shadows camera={{position:[0,5,9],fov:55}} dpr={[1,1.5]} gl={{antialias:true,powerPreference:'high-performance'}}>
   <color attach="background" args={['#a8c8d2']} /><fog attach="fog" args={['#b7c9bd',28,100]} />
   <ambientLight intensity={0.65}/><directionalLight position={[30,45,20]} intensity={2} castShadow shadow-mapSize={[1024,1024]}/><Sky sunPosition={[80,30,40]}/>
   <Suspense fallback={null}><Physics gravity={[0,-9.81,0]}><World/><Player/></Physics></Suspense>
  </Canvas>
  <Hud/><TouchControls/><Loader/>
 </>;
}
