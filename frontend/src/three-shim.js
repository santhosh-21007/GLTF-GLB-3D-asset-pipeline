import * as THREE from '../node_modules/three/build/three.module.js';
import { Timer } from '../node_modules/three/examples/jsm/misc/Timer.js';

if (!THREE.MeshPhysicalMaterial.prototype.hasOwnProperty('envMapRotation')) {
  Object.defineProperty(THREE.MeshPhysicalMaterial.prototype, 'envMapRotation', {
    get() {
      if (!this._envMapRotation) {
        this._envMapRotation = new THREE.Euler();
      }
      return this._envMapRotation;
    },
    set(val) {
      this._envMapRotation = val;
    },
    configurable: true,
    enumerable: true
  });
}

export * from '../node_modules/three/build/three.module.js';
export { Timer };
export default THREE;
