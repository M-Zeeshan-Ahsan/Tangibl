"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";

export default function MeshLogger() {
  const scene = useThree((state) => state.scene);

  // 1️⃣ Logging and random colors
  useEffect(() => {
    console.log("🔍 Debugging all meshes...");

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;

        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();

        // Assign random color
        mesh.material = (mesh.material as THREE.Material).clone();
        (mesh.material as THREE.MeshStandardMaterial).color.set(
          Math.random() * 0xffffff
        );

        // Add bounding box helper
        const box = new THREE.BoxHelper(mesh, 0xff0000);
        scene.add(box);

        console.log(
          "Mesh:",
          mesh.name,
          "| Vertices:",
          mesh.geometry.attributes.position.count,
          "| BoundingBox Y:",
          mesh.geometry.boundingBox!.min.y.toFixed(3),
          "-",
          mesh.geometry.boundingBox!.max.y.toFixed(3)
        );
      }
    });
  }, [scene]);

  // 2️⃣ Assign final colors after identifying meshes
  useEffect(() => {
    const laces1 = scene.getObjectByName("Object_15") as THREE.Mesh | null;
    const laces2 = scene.getObjectByName("Object_9") as THREE.Mesh | null;
    const sidePannel = scene.getObjectByName("Object_33") as THREE.Mesh | null;
    const upper = scene.getObjectByName("Object_42") as THREE.Mesh | null;
    const sole = scene.getObjectByName("Object_39") as THREE.Mesh | null;
    const backStripe = scene.getObjectByName("Object_18") as THREE.Mesh | null;
    const laces3 = scene.getObjectByName("Object_21") as THREE.Mesh | null;

    if (upper)
      (upper.material as THREE.MeshStandardMaterial).color.set(0xff0000); // red
    if (laces1)
      (laces1.material as THREE.MeshStandardMaterial).color.set(0x00ff00); // green
    if (laces2)
      (laces2.material as THREE.MeshStandardMaterial).color.set(0x00ff00); // green
    if (laces3)
      (laces3.material as THREE.MeshStandardMaterial).color.set(0x00ff00); // green
    if (sidePannel)
      (sidePannel.material as THREE.MeshStandardMaterial).color.set(0x0000ff); // blue

    if (sole) (sole.material as THREE.MeshStandardMaterial).color.set(0x964b00); // brown
    if (backStripe)
      (backStripe.material as THREE.MeshStandardMaterial).color.set(0xffd700); // gold for logo
  }, [scene]);

  return null;
}
