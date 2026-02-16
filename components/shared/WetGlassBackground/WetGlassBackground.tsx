import { Canvas, Fill, Shader, Skia, useClock } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';

const SHADER_SOURCE = `
uniform float uTime;
uniform vec2 uResolution;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 hash2v(vec2 p) {
    return vec2(
        fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453),
        fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453)
    );
}

float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    for (int i = 0; i < 4; i++) {
        v += a * valueNoise(p);
        p = p * 2.0 + shift;
        a *= 0.5;
    }
    return v;
}

float voronoi(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float minDist = 1.0;

    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 neighbor = vec2(float(x), float(y));
            vec2 point = hash2v(i + neighbor);
            vec2 diff = neighbor + point - f;
            float d = dot(diff, diff);
            minDist = min(minDist, d);
        }
    }
    return sqrt(minDist);
}

vec4 main(vec2 fragCoord) {
    vec2 uv = fragCoord / uResolution;
    float t = uTime;

    vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
    vec2 uvA = uv * aspect;

    // 1. BASE LAYER
    float baseGrad = mix(0.04, 0.07, uv.y);
    float blob1 = fbm(uvA * 1.5 + vec2(t * 0.008, t * 0.005));
    float blob2 = fbm(uvA * 2.0 + vec2(-t * 0.006, t * 0.01));
    float blobs = mix(blob1, blob2, 0.5);
    float base = baseGrad + blobs * 0.06;

    // 2. CONDENSATION TEXTURE
    float voroScale = 35.0;
    float voro = voronoi(uvA * voroScale);
    float beadEdge = smoothstep(0.02, 0.08, voro);
    float beadInterior = smoothstep(0.15, 0.0, voro);
    float beadRefract = hash(floor(uvA * voroScale)) * 0.03;
    float condensation = beadEdge * 0.04 + beadInterior * 0.08 + beadRefract * beadInterior;

    // 3. FLOWING LIQUID STREAMS
    float flowY = uv.y * 3.0 + t * 0.04;
    float flowX = uv.x * 8.0;
    float stream1 = fbm(vec2(flowX, flowY) + vec2(t * 0.01, 0.0));
    float stream2 = fbm(vec2(flowX * 1.5 + 3.0, flowY * 0.8) + vec2(-t * 0.015, 0.0));

    float streamMask1 = smoothstep(0.52, 0.58, stream1) * smoothstep(0.65, 0.58, stream1);
    float streamMask2 = smoothstep(0.50, 0.56, stream2) * smoothstep(0.63, 0.56, stream2);
    float streams = (streamMask1 + streamMask2 * 0.7) * 0.12;

    float dripY = uv.y * 1.5 + t * 0.06;
    float drip = fbm(vec2(uv.x * 15.0, dripY));
    float dripMask = smoothstep(0.54, 0.57, drip) * smoothstep(0.60, 0.57, drip);
    streams += dripMask * 0.15;

    // 4. SPECULAR HIGHLIGHTS
    vec2 lightDir = normalize(vec2(0.6, -0.8));

    float eps = 0.002;
    float vL = voronoi((uvA + vec2(-eps, 0.0)) * voroScale);
    float vR = voronoi((uvA + vec2(eps, 0.0)) * voroScale);
    float vU = voronoi((uvA + vec2(0.0, -eps)) * voroScale);
    float vD = voronoi((uvA + vec2(0.0, eps)) * voroScale);
    vec2 normal = vec2(vR - vL, vD - vU) / (2.0 * eps);

    float spec = dot(normalize(normal), lightDir);
    spec = pow(max(spec, 0.0), 12.0) * 0.35;

    float sL = fbm(vec2((flowX - eps * 8.0), flowY));
    float sR = fbm(vec2((flowX + eps * 8.0), flowY));
    float streamSpec = (sR - sL) / (eps * 16.0);
    streamSpec = pow(max(streamSpec * 0.5 + 0.5, 0.0), 8.0) * streamMask1 * 0.2;

    // 5. COMBINE
    float lum = base + condensation + streams + spec + streamSpec;

    vec3 darkBase = vec3(0.04, 0.04, 0.06);
    vec3 midGrey = vec3(0.165, 0.176, 0.208);
    vec3 highlight = vec3(0.75, 0.77, 0.815);

    vec3 color = mix(darkBase, midGrey, smoothstep(0.0, 0.15, lum));
    color = mix(color, highlight, smoothstep(0.15, 0.5, lum));

    color += vec3(-0.005, 0.0, 0.01) * smoothstep(0.05, 0.12, lum) * smoothstep(0.25, 0.12, lum);

    return vec4(color, 1.0);
}
`;

export const WetGlassBackground: React.FC = () => {
    const { width, height } = useWindowDimensions();
    const clock = useClock();

    const source = useMemo(() => Skia.RuntimeEffect.Make(SHADER_SOURCE), []);

    const uniforms = useDerivedValue(() => ({
        uTime: clock.value / 1000,
        uResolution: [width, height] as const,
    }));

    if (!source) return null;

    return (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <Fill>
                <Shader source={source} uniforms={uniforms} />
            </Fill>
        </Canvas>
    );
};
