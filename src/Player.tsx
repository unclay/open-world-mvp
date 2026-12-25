import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './store';

const keys = new Set<string>();
const dampAngle = (current: number, target: number, amount: number) =>
  current + Math.atan2(Math.sin(target - current), Math.cos(target - current)) * amount;

export default function Player() {
  const body = useRef<RapierRigidBody>(null);
  const character = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const yaw = useRef(0);
  const pitch = useRef(0.28);
  const distance = useRef(7);
  const jump = useRef(false);
  const jumpTime = useRef(0);
  const phase = useRef(0);
  const { camera, gl } = useThree();
  const setSpeed = useGameStore((s) => s.setSpeed);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code);
      if (e.code === 'Space' && !e.repeat) jump.current = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const context = (e: MouseEvent) => e.preventDefault();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const pd = (e: PointerEvent) => {
      if (e.pointerType === 'touch') { if (e.clientX < window.innerWidth * 0.38) return; dragging = true; lastX = e.clientX; lastY = e.clientY; return; }
      if (e.button !== 2) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const pm = (e: PointerEvent) => {
      if (!dragging) return;
      yaw.current -= (e.clientX - lastX) * 0.006;
      pitch.current = THREE.MathUtils.clamp(pitch.current + (e.clientY - lastY) * 0.004, -0.15, 0.85);
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const pu = () => { dragging = false; };
    const wheel = (e: WheelEvent) => {
      distance.current = THREE.MathUtils.clamp(distance.current + e.deltaY * 0.008, 3, 13);
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    gl.domElement.addEventListener('contextmenu', context);
    gl.domElement.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    gl.domElement.addEventListener('wheel', wheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      gl.domElement.removeEventListener('contextmenu', context);
      gl.domElement.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      gl.domElement.removeEventListener('wheel', wheel);
      keys.clear();
    };
  }, [gl]);

  useFrame((_, dt) => {
    const rb = body.current;
    if (!rb) return;

    const touch = useGameStore.getState();
    const forward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown')) + touch.touchY;
    const side = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft')) + touch.touchX;
    const input = new THREE.Vector2(side, forward);
    if (input.lengthSq() > 1) input.normalize();

    const cameraForward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const cameraRight = new THREE.Vector3(-cameraForward.z, 0, cameraForward.x);
    const move = cameraForward.multiplyScalar(input.y).add(cameraRight.multiplyScalar(input.x));
    const running = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.touchRun;
    const maxSpeed = running ? 8 : 4.5;
    if (move.lengthSq() > 0) move.normalize();

    const velocity = rb.linvel();
    const blend = 1 - Math.exp(-12 * dt);
    rb.setLinvel({
      x: THREE.MathUtils.lerp(velocity.x, move.x * maxSpeed, blend),
      y: velocity.y,
      z: THREE.MathUtils.lerp(velocity.z, move.z * maxSpeed, blend),
    }, true);

    if (jump.current || touch.touchJump) {
      if (jumpTime.current === 0 && Math.abs(velocity.y) < 0.12) {
        rb.applyImpulse({ x: 0, y: 5.2, z: 0 }, true);
        jumpTime.current = 0.001;
      }
      jump.current = false;
    }

    const speed = Math.hypot(velocity.x, velocity.z);
    const airborne = Math.abs(velocity.y) > 0.35 || jumpTime.current > 0;
    const targetFrequency = speed > 0.15 ? (running ? 12 : 8) : 0;
    phase.current += dt * targetFrequency;
    if (jumpTime.current > 0) jumpTime.current += dt;
    if (jumpTime.current > 0.85) jumpTime.current = 0;

    const characterGroup = character.current;
    if (characterGroup && speed > 0.12) {
      const targetYaw = Math.atan2(move.x, move.z);
      characterGroup.rotation.y = dampAngle(characterGroup.rotation.y, targetYaw, 1 - Math.exp(-10 * dt));
    }

    const walkAmount = THREE.MathUtils.clamp(speed / 4.5, 0, 1.35);
    const swing = Math.sin(phase.current) * walkAmount;
    const jumpPose = airborne ? 1 : 0;
    const smooth = 1 - Math.exp(-14 * dt);

    if (leftLeg.current && rightLeg.current) {
      leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, swing * 0.9 - jumpPose * 0.45, smooth);
      rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -swing * 0.9 - jumpPose * 0.45, smooth);
    }
    if (leftArm.current && rightArm.current) {
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -swing * 0.75 - jumpPose * 0.85, smooth);
      rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, swing * 0.75 - jumpPose * 0.85, smooth);
      leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, jumpPose * 0.12, smooth);
      rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, -jumpPose * 0.12, smooth);
    }
    if (torso.current) {
      const breathe = Math.sin(performance.now() * 0.0018) * 0.018;
      torso.current.position.y = THREE.MathUtils.lerp(torso.current.position.y, 0.55 + breathe + Math.abs(swing) * 0.025 + jumpPose * 0.08, smooth);
      torso.current.rotation.x = THREE.MathUtils.lerp(torso.current.rotation.x, -jumpPose * 0.12, smooth);
    }
    if (head.current) {
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, jumpPose * 0.08, smooth);
    }

    setSpeed(speed);

    const position = rb.translation();
    const target = new THREE.Vector3(position.x, position.y + 1.1, position.z);
    const horizontal = Math.cos(pitch.current) * distance.current;
    const desired = new THREE.Vector3(
      position.x + Math.sin(yaw.current) * horizontal,
      position.y + 2.2 + Math.sin(pitch.current) * distance.current,
      position.z + Math.cos(yaw.current) * horizontal,
    );
    camera.position.lerp(desired, 1 - Math.exp(-7 * dt));
    camera.lookAt(target);
  });

  return (
    <RigidBody ref={body} position={[0, 2, 0]} colliders={false} lockRotations linearDamping={3} friction={1}>
      <CapsuleCollider args={[0.55, 0.38]} />
      <group ref={character}>
        <group ref={torso} position={[0, 0.55, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.38, 0.75, 6, 12]} />
            <meshStandardMaterial color="#d5a36d" roughness={0.8} />
          </mesh>
        </group>
        <group ref={head} position={[0, 1.35, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#d9b18b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.03, 0.27]}>
            <boxGeometry args={[0.32, 0.12, 0.08]} />
            <meshStandardMaterial color="#263b42" />
          </mesh>
        </group>
        <group ref={leftArm} position={[-0.46, 0.94, 0]}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <capsuleGeometry args={[0.13, 0.48, 5, 8]} />
            <meshStandardMaterial color="#d9b18b" roughness={0.85} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.46, 0.94, 0]}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <capsuleGeometry args={[0.13, 0.48, 5, 8]} />
            <meshStandardMaterial color="#d9b18b" roughness={0.85} />
          </mesh>
        </group>
        <group ref={leftLeg} position={[-0.2, 0.12, 0]}>
          <mesh position={[0, -0.37, 0]} castShadow>
            <capsuleGeometry args={[0.16, 0.48, 5, 8]} />
            <meshStandardMaterial color="#344b5a" roughness={0.9} />
          </mesh>
        </group>
        <group ref={rightLeg} position={[0.2, 0.12, 0]}>
          <mesh position={[0, -0.37, 0]} castShadow>
            <capsuleGeometry args={[0.16, 0.48, 5, 8]} />
            <meshStandardMaterial color="#344b5a" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </RigidBody>
  );
}
