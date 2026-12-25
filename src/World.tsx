import { RigidBody } from '@react-three/rapier';
function Tree({position,scale=1}:{position:[number,number,number];scale?:number}) {
 return <group position={position} scale={scale}>
  <mesh position={[0,1,0]} castShadow><cylinderGeometry args={[0.16,0.24,2,8]}/><meshStandardMaterial color="#594332" roughness={1}/></mesh>
  <mesh position={[0,2.45,0]} castShadow><coneGeometry args={[1.05,2.5,9]}/><meshStandardMaterial color="#315d42" roughness={1}/></mesh>
  <mesh position={[0,3.25,0]} castShadow><coneGeometry args={[0.72,1.8,9]}/><meshStandardMaterial color="#3d704d" roughness={1}/></mesh>
 </group>;
}
function Cabin() { return <group position={[7,0,-7]}>
 <mesh position={[0,1.2,0]} castShadow receiveShadow><boxGeometry args={[4,2.4,3.5]}/><meshStandardMaterial color="#9b7955"/></mesh>
 <mesh position={[0,2.85,0]} castShadow><coneGeometry args={[3.1,1.5,4]}/><meshStandardMaterial color="#493c32"/></mesh>
 <mesh position={[0,0.85,1.76]}><boxGeometry args={[0.85,1.7,0.08]}/><meshStandardMaterial color="#3a2920"/></mesh>
 </group>; }
export default function World() {
 const trees:[number,number,number][]=[[-5,0,-5],[-9,0,-2],[-12,0,-9],[-4,0,-12],[2,0,-13],[12,0,-4],[14,0,2],[9,0,9],[2,0,12],[-8,0,9],[-14,0,5],[18,0,-12],[-18,0,-14],[20,0,13],[-20,0,15]];
 return <><RigidBody type="fixed" colliders="cuboid"><mesh position={[0,-0.25,0]} receiveShadow><boxGeometry args={[200,0.5,200]}/><meshStandardMaterial color="#668b58" roughness={1}/></mesh></RigidBody>
 {trees.map((p,i)=><Tree key={i} position={p} scale={0.8+(i%3)*0.18}/>)}<Cabin/></>;
}