// Risco de fogo (rastro de reentrada): fita aditiva voltada para a câmera, cabeça brilhante e cauda que esfria.
//   const s = new Streak(L, parent, { color, hot, width, head })
//   s.set(headPos, dirDoMovimento, comprimento, largura, camera, alpha)   (tudo no espaço do mundo; chame a cada quadro)
import * as THREE from 'three';
import { glowTex } from '../comum/espaco.js';

const GT = { t: null };
export class Streak {
  constructor(L, parent, o = {}) {
    GT.t ||= glowTex(128, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,240,210,0.85)'], [0.45, 'rgba(255,170,80,0.28)'], [1, 'rgba(255,120,40,0)']]);
    this.u = { uA: { value: 1 }, uHot: { value: new THREE.Color(o.hot ?? '#fff3c4') }, uCol: { value: new THREE.Color(o.color ?? '#ff7a26') }, uGain: { value: o.gain ?? 1.6 } };
    const geo = new THREE.PlaneGeometry(1, 1, 1, 1); geo.translate(-0.5, 0, 0); // cabeça em x = 0, cauda em x = -1
    this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float uA, uGain; uniform vec3 uHot, uCol; varying vec2 vUv;
        void main(){
          float x = vUv.x, y = abs(vUv.y - 0.5) * 2.0;
          float w = mix(0.25, 1.0, pow(x, 0.6));            // mais fino na cauda
          float core = exp(-pow(y / max(w, 0.05), 2.0) * 5.0);
          float glow = exp(-pow(y / max(w, 0.05), 2.0) * 1.4) * 0.35;
          float k = pow(x, 2.4);
          vec3 c = mix(uCol * 0.7, uHot, smoothstep(0.55, 1.0, x));
          gl_FragColor = vec4(c * (core + glow) * k * uA * uGain, 1.0);
        }`
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 20;
    this.head = new THREE.Sprite(new THREE.SpriteMaterial({ map: GT.t, color: o.head ?? '#ffd59a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.head.renderOrder = 21;
    parent.add(this.mesh, this.head);
    this._x = new THREE.Vector3(); this._y = new THREE.Vector3(); this._z = new THREE.Vector3(); this._m = new THREE.Matrix4();
  }
  set(pos, dir, len, width, cam, a = 1, headSize = width * 3) {
    const vis = a > 0.005 && len > 1e-4;
    this.mesh.visible = this.head.visible = vis; if (!vis) return;
    this._x.copy(dir).normalize();
    this._z.subVectors(cam.position, pos).normalize();
    this._y.crossVectors(this._z, this._x).normalize();
    this._z.crossVectors(this._x, this._y).normalize();
    this._m.makeBasis(this._x, this._y, this._z).scale(new THREE.Vector3(len, width, 1)).setPosition(pos);
    this.mesh.matrixAutoUpdate = false; this.mesh.matrix.copy(this._m); this.mesh.matrixWorldNeedsUpdate = true;
    this.u.uA.value = a;
    this.head.position.copy(pos); this.head.scale.setScalar(headSize); this.head.material.opacity = Math.min(1, a);
  }
}
