import * as THREE from 'three';

/**
 * Shared curved-world horizon, aerial-perspective mist, Mie sun-scatter,
 * and botanical foliage wind uniforms.
 */
export const worldCurveUniforms = {
  uCurveAmount: { value: 0.00052 },
  uCurveBendX: { value: 0 },
  uCurveOriginZ: { value: 0 },
  uMistColor: { value: new THREE.Color('#f7d0a6') },
  uMistStrength: { value: 0.42 },
  uSunScatterColor: { value: new THREE.Color('#fff2cf') },
  uSunDir: { value: new THREE.Vector3(0.35, 0.34, -0.87).normalize() },
  uWindTime: { value: 0 },
};

function injectSharedShaderHooks(
  material: THREE.Material,
  cacheKey: string,
  withWind: boolean,
): void {
  material.customProgramCacheKey = () => cacheKey;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCurveAmount = worldCurveUniforms.uCurveAmount;
    shader.uniforms.uCurveBendX = worldCurveUniforms.uCurveBendX;
    shader.uniforms.uCurveOriginZ = worldCurveUniforms.uCurveOriginZ;
    shader.uniforms.uMistColor = worldCurveUniforms.uMistColor;
    shader.uniforms.uMistStrength = worldCurveUniforms.uMistStrength;
    shader.uniforms.uSunScatterColor = worldCurveUniforms.uSunScatterColor;
    shader.uniforms.uSunDir = worldCurveUniforms.uSunDir;
    shader.uniforms.uWindTime = worldCurveUniforms.uWindTime;

    const windDecl = withWind ? '\nuniform float uWindTime;' : '';
    const windBlock = withWind
      ? `\nfloat sdWindAmp = clamp((mvPosition.y + 0.65) * 0.14, 0.0, 0.32);
float sdWindPhase = uWindTime * 1.65 + sdWorldPos.x * 0.27 + sdWorldPos.z * 0.19;
sdWorldPos.x += sin(sdWindPhase) * sdWindAmp;
sdWorldPos.z += cos(sdWindPhase * 0.78) * sdWindAmp * 0.6;`
      : '';

    const hasFogChunk = shader.fragmentShader.includes('#include <fog_fragment>');

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uCurveAmount;
uniform float uCurveBendX;
uniform float uCurveOriginZ;${windDecl}${hasFogChunk ? '\nvarying vec3 vSdWorldPos;\nvarying float vSdDist;' : ''}`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
vec4 sdWorldPos = modelMatrix * mvPosition;
float sdDist = max(0.0, uCurveOriginZ - sdWorldPos.z);${windBlock}
sdWorldPos.x += uCurveBendX * sdDist * sdDist;
sdWorldPos.y -= uCurveAmount * sdDist * sdDist;${hasFogChunk ? '\nvSdWorldPos = sdWorldPos.xyz;\nvSdDist = length(cameraPosition - sdWorldPos.xyz);' : ''}
mvPosition = viewMatrix * sdWorldPos;
gl_Position = projectionMatrix * mvPosition;`,
      );

    if (hasFogChunk) {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 uMistColor;
uniform float uMistStrength;
uniform vec3 uSunScatterColor;
uniform vec3 uSunDir;
varying vec3 vSdWorldPos;
varying float vSdDist;`,
        )
        .replace(
          '#include <fog_fragment>',
          `#include <fog_fragment>
float sdMistHeight = exp(-max(0.0, vSdWorldPos.y + 18.0) * 0.088);
float sdMistFactor = sdMistHeight * smoothstep(28.0, 225.0, vSdDist) * uMistStrength;
vec3 sdRay = normalize(vSdWorldPos - cameraPosition);
float sdMie = pow(max(dot(sdRay, normalize(uSunDir)), 0.0), 4.5) * smoothstep(42.0, 275.0, vSdDist) * 0.11;
gl_FragColor.rgb = mix(gl_FragColor.rgb, uMistColor, clamp(sdMistFactor, 0.0, 0.48));
gl_FragColor.rgb += uSunScatterColor * sdMie;`,
        );
    }
  };
}

/**
 * Injects world-space vertical horizon curvature + low valley mist + directional
 * Mie sun-scatter into any Three.js material via onBeforeCompile.
 */
export function applyWorldCurve<T extends THREE.Material>(material: T): T {
  injectSharedShaderHooks(material, 'sundrift-world-curve-v2', false);
  return material;
}

/** Same horizon curve & aerial mist plus gentle breeze sway for botanical leaf cards. */
export function applyFoliageWind<T extends THREE.Material>(material: T): T {
  injectSharedShaderHooks(material, 'sundrift-foliage-wind-v2', true);
  return material;
}
