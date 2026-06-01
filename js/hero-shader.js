/* ==============================================
   ESSENCE — Hero WebGL Shader (Three.js)
   Ripple Distortion Effect on Mouse Move
   ============================================== */

(function () {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    // ── Scene Setup ──
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // ── Mouse Tracking (Lerp Interpolation) ──
    const mouse = { x: 0.5, y: 0.5 };        // Target
    const smoothMouse = { x: 0.5, y: 0.5 };   // Current (interpolated)

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX / window.innerWidth;
        mouse.y = 1.0 - (e.clientY / window.innerHeight); // Flip Y for GLSL
    });

    // ── Shaders ──
    const vertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        precision mediump float;
        uniform sampler2D uTexture;
        uniform vec2 uMouse;
        uniform float uTime;
        uniform float uIntensity;
        varying vec2 vUv;

        void main() {
            vec2 uv = vUv;

            // Distance from current pixel to mouse
            float dist = distance(uv, uMouse);

            // Ripple: concentric sine waves emanating from mouse
            float ripple = sin(dist * 25.0 - uTime * 3.0) * uIntensity;
            
            // Falloff: effect is stronger near the mouse
            float falloff = smoothstep(0.5, 0.0, dist);
            
            // Displace UVs
            vec2 displacement = normalize(uv - uMouse) * ripple * falloff * 0.04;
            uv += displacement;

            // Chromatic aberration near mouse
            float r = texture2D(uTexture, uv + displacement * 0.5).r;
            float g = texture2D(uTexture, uv).g;
            float b = texture2D(uTexture, uv - displacement * 0.5).b;

            // Darken
            vec3 color = vec3(r, g, b) * 0.45;
            
            // Subtle vignette
            float vignette = smoothstep(1.4, 0.5, length(vUv - 0.5) * 1.4);
            color *= vignette;

            gl_FragColor = vec4(color, 1.0);
        }
    `;

    // ── Uniforms ──
    const uniforms = {
        uTexture: { value: null },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uTime: { value: 0 },
        uIntensity: { value: 1.0 }
    };

    // ── Geometry + Material ──
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // ── Load Texture ──
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
        'https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=2070&auto=format&fit=crop',
        (texture) => {
            texture.minFilter = THREE.LinearFilter;
            texture.magFilter = THREE.LinearFilter;
            uniforms.uTexture.value = texture;
        }
    );

    // ── Fallback: simple dark bg while image loads ──
    renderer.setClearColor(0x0A0A0A, 1);

    // ── Render Loop ──
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();
        uniforms.uTime.value = elapsed;

        // Smooth interpolation (Lerp) — 0.05 = very smooth, 0.2 = snappy
        smoothMouse.x += (mouse.x - smoothMouse.x) * 0.05;
        smoothMouse.y += (mouse.y - smoothMouse.y) * 0.05;
        uniforms.uMouse.value.set(smoothMouse.x, smoothMouse.y);

        renderer.render(scene, camera);
    }
    animate();

    // ── Resize Handler ──
    window.addEventListener('resize', () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

})();
