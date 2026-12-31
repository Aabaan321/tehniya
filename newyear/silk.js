'use strict';
/* Moving silk behind everything. Three colours at a time: the shadow in the folds,
   the cloth itself, and the sheen where light catches it. */
const Silk = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const cloth = (...c) => c.flatMap(rgb);
  const YEAR = [                              /* one for each page she stops on */
    cloth('#2d0212', '#cf1f55', '#ffcb8a'),   /* rose     */
    cloth('#01161c', '#006a75', '#4ff5d2'),   /* peacock  */
    cloth('#02160c', '#04703f', '#d3f25e'),   /* emerald  */
    cloth('#0d0438', '#401bc4', '#ff66c8'),   /* violet   */
    cloth('#01103a', '#0752c4', '#7fe3ff'),   /* sapphire */
    cloth('#3a1400', '#d08a10', '#fff3b0'),   /* gold     */
    cloth('#280800', '#b83c04', '#ffd765'),   /* ember    */
    cloth('#17021f', '#620e7a', '#ff6f9d')    /* orchid   */
  ];
  const RUBY = cloth('#1a0008', '#9c0632', '#ff7d45');

  const NIGHT = cloth('#0b0007', '#5c0428', '#ff4d5e');

  const cv = document.getElementById('silk');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  let u = null, now = YEAR[0].slice(), scale = .6;

  if (gl) {
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform vec2 r; uniform float t, k; uniform vec2 m; uniform vec3 lo, mid, hi;
      float fold(vec2 p){
        for(float i=1.;i<4.;i++){
          p.x+=.62/i*sin(i*1.55*p.y+t*.21+i*1.7);
          p.y+=.48/i*cos(i*1.35*p.x-t*.17+i*.9);
        }
        return .5+.5*sin(p.x*2.3+p.y*1.25)+.16*sin(p.x*5.1-p.y*2.2);
      }
      void main(){
        vec2 q=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);
        float near=exp(-dot(q-m,q-m)*9.)*k;
        vec2 p=mat2(.82,.57,-.57,.82)*(q+(q-m)*near*.35)*1.75;
        float e=.012, h=fold(p);
        vec3 n=normalize(vec3(h-fold(p+vec2(e,0.)),h-fold(p+vec2(0.,e)),e*2.3));
        vec3 l=normalize(vec3(-.45,.62,.64));
        float d=max(dot(n,l),0.), s=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),15.);
        float rim=pow(1.-n.z,2.2);
        vec3 c=mix(lo,mid,smoothstep(.05,1.,d*.85+h*.28));
        c+=(mid*.55+hi*.16)*near*(.35+h);
        c+=mid*rim*.35+hi*(s*.5+rim*d*.32);
        c*=1.-.42*smoothstep(.35,1.25,length(q));
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
        gl_FragColor=vec4(c,1.);
      }`));
    gl.linkProgram(p);
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      u = {}; for (const k of ['r', 't', 'k', 'm', 'lo', 'mid', 'hi']) u[k] = gl.getUniformLocation(p, k);
    }
  }
  function size() {
    cv.width = Math.ceil(cv.clientWidth * scale); cv.height = Math.ceil(cv.clientHeight * scale);
    if (gl) gl.viewport(0, 0, cv.width, cv.height);
  }
  /* the cloth lifts and catches light where her finger is */
  const at = [0, 0], to = [0, 0]; let warm = 0;
  function touch(x, y) {
    const s = Math.min(innerWidth, innerHeight);
    to[0] = (x - innerWidth / 2) / s; to[1] = (innerHeight / 2 - y) / s;
    if (warm < .02) { at[0] = to[0]; at[1] = to[1]; }
    warm = 1;
  }
  /* ease toward a cloth and draw one frame */
  function draw(t, want, k) {
    for (let i = 0; i < 9; i++) now[i] += (want[i] - now[i]) * k;
    if (!u) {
      const c = i => `rgb(${now.slice(i, i + 3).map(v => Math.round(v * 255))})`;
      document.body.style.background = `radial-gradient(circle at 35% 20%, ${c(3)}, ${c(0)} 95%) fixed`; cv.style.display = 'none';
      return;
    }
    gl.uniform2f(u.r, cv.width, cv.height); gl.uniform1f(u.t, t);
    at[0] += (to[0] - at[0]) * .12; at[1] += (to[1] - at[1]) * .12; warm *= .985;
    gl.uniform2f(u.m, at[0], at[1]); gl.uniform1f(u.k, warm);
    gl.uniform3fv(u.lo, now.slice(0, 3)); gl.uniform3fv(u.mid, now.slice(3, 6)); gl.uniform3fv(u.hi, now.slice(6, 9));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { draw, size, touch, cloth, YEAR, RUBY, NIGHT };
})();
