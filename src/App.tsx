import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader, Sky } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import World from './World';
import Player from './Player';
import { useGameStore } from './store';
function Hud() {
 const speed = useGameStore(s => s.speed);
 return <div className="hud"><div className="brand">OPEN WORLD <span>／ PROTOTYPE</span></div><div className="help">WASD 移动 · Shift 奔跑 · Space 跳跃 · 右键拖动旋转 · 滚轮缩放</div><div className="status">速度 <b>{speed.toFixed(1)}</b></div></div>;
}
export default function App() {
 return <><Canvas shadows camera={{position:[0,5,9],fov:55}} dpr={[1,2]}>
  <color attach="background" args={['#a8c8d2']} /><fog attach="fog" args={['#b7c9bd',28,100]} />
  <ambientLight intensity={0.65}/><directionalLight position={[30,45,20]} intensity={2} castShadow shadow-mapSize={[2048,2048]}/><Sky sunPosition={[80,30,40]}/>
  <Suspense fallback={null}><Physics gravity={[0,-9.81,0]}><World/><Player/></Physics></Suspense>
 </Canvas><Hud/><Loader/></>;
}