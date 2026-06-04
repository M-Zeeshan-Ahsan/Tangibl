import React, { useState, useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

export default function PerformanceMonitor() {
  const { gl, scene } = useThree();
  const [stats, setStats] = useState({
    vertices: 0,
    faces: 0,
    materials: 0,
    frameTime: 0,
    fps: 0,
    geometries: 0,
    textures: 0,
    memory: 0, // JS Heap used in MB
  });

  const lastUpdate = useRef(0);
  const frameCount = useRef(0);
  const lastFpsTime = useRef(0);

  useFrame((state, delta) => {
    const now = performance.now();
    frameCount.current++;

    // Update FPS every 1 second
    if (now - lastFpsTime.current >= 1000) {
      const fps = Math.round((frameCount.current * 1000) / (now - lastFpsTime.current));
      lastFpsTime.current = now;
      frameCount.current = 0;
      
      // We update other stats here too to avoid too many re-renders
      let verts = 0;
      let faces = 0;
      const materials = new Set();

      scene.traverse((object) => {
        if ((object as THREE.Mesh).isMesh) {
          const mesh = object as THREE.Mesh;
          const geometry = mesh.geometry;
          if (geometry) {
            verts += geometry.attributes.position.count;
            if (geometry.index) {
              faces += geometry.index.count / 3;
            } else {
              faces += geometry.attributes.position.count / 3;
            }
          }

          if (mesh.material) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => materials.add(m.uuid));
            } else {
              materials.add(mesh.material.uuid);
            }
          }
        }
      });

      // Memory (Chrome specific usually)
      const perf = window.performance as any;
      const memory = perf.memory ? Math.round(perf.memory.usedJSHeapSize / 1048576) : 0;

      setStats({
        vertices: verts,
        faces: Math.floor(faces),
        materials: materials.size,
        frameTime: Math.round(delta * 1000 * 100) / 100,
        fps: fps,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        memory: memory,
      });
    }
  });

  return (
    <Html fullscreen style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          width: 200,
          background: "rgba(0, 0, 0, 0.7)",
          color: "#0f0",
          fontFamily: "monospace",
          fontSize: "11px",
          padding: "10px",
          borderRadius: "4px",
          backdropFilter: "blur(4px)",
          border: "1px solid rgba(0, 255, 0, 0.3)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          zIndex: 9999
        }}
      >
        <div style={{ fontWeight: "bold", borderBottom: "1px solid #333", paddingBottom: "4px", marginBottom: "4px" }}>
          REALTIME STATS
        </div>
        <StatRow label="FPS" value={stats.fps} />
        <StatRow label="Frame Time" value={`${stats.frameTime} ms`} />
        <div style={{ height: 4 }} />
        <StatRow label="Vertices" value={stats.vertices.toLocaleString()} />
        <StatRow label="Faces" value={stats.faces.toLocaleString()} />
        <StatRow label="Materials" value={stats.materials} />
        <div style={{ height: 4 }} />
        <StatRow label="Geometries" value={stats.geometries} />
        <StatRow label="Textures" value={stats.textures} />
        {stats.memory > 0 && (
          <StatRow label="JS Heap" value={`${stats.memory} MB`} />
        )}
      </div>
    </Html>
  );
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "#aaa" }}>{label}:</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}
