import * as THREE from 'three';

/**
 * Shared curved-world horizon uniforms.
 * Gently bends distant geometry downward so sky-causeways, mesas, and ramps
 * crest naturally over the horizon like Wipeout / Alto's Odyssey.
 */
export const worldCurveUniforms = {
  uCurveAmount: { value: 0.00052 },
  uCurveOriginZ: { value: 0 },
};

/**
 * Injects world-space vertical horizon curvature into any Three.js MeshStandardMaterial
 * or MeshBasicMaterial via onBeforeCompile with a stable cache key.
 */
export function applyWorldCurve<T extends THREE.Material>(material: T): T {
  material.customProgramCacheKey = () => 'sundrift-world-curve-v1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCurveAmount = worldCurveUniforms.uCurveAmount;
    shader.uniforms.uCurveOriginZ = worldCurveUniforms.uCurveOriginZ;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uCurveAmount;
uniform float uCurveOriginZ;`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
vec4 sdWorldPos = modelMatrix * mvPosition;
float sdDist = max(0.0, uCurveOriginZ - sdWorldPos.z);
sdWorldPos.y -= uCurveAmount * sdDist * sdDist;
mvPosition = viewMatrix * sdWorldPos;
gl_Position = projectionMatrix * mvPosition;`,
      );
  };
  return material;
}
