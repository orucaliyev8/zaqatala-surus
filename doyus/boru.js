// Render boru xətti: HDR kadr, iki kaskadlı kölgə, SSAO, bloom, AgX ton xəritəsi (sürüş simulyatorundakı xəttin yığcam variantı)
const Gfx = {};
{
  const C = THREE.ShaderChunk, G = Gfx;
  { const s = C.lights_fragment_begin, i0 = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), i1 = s.indexOf('#if ( NUM_RECT_AREA_LIGHTS'), old = s.slice(i0, i1);
    C.lights_fragment_begin = s.slice(0, i0) + `
    float sunVis = 1.;
    #if defined( RE_Direct ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
    {
      DirectionalLight dl0 = directionalLights[ 0 ]; getDirectionalLightInfo( dl0, directLight );
      if ( receiveShadow ) {
        vec3 q0 = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w, e0 = abs( q0 - .5 ) * 2.; float w0 = 1. - smoothstep( .84, .97, max( e0.x, e0.y ) );
        float s0 = 1., s1 = 1.;
        if ( w0 > 0. ) s0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
        if ( w0 < 1. ) { vec3 q1 = vDirectionalShadowCoord[ 1 ].xyz / vDirectionalShadowCoord[ 1 ].w, e1 = abs( q1 - .5 ) * 2.; s1 = mix( getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ), 1., smoothstep( .85, .98, max( e1.x, e1.y ) ) ); }
        sunVis = mix( s1, s0, w0 );
      }
      directLight.color *= sunVis; RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    }
    #else
    ` + old + `
    #endif
    ` + s.slice(i1); }
  // hava perspektivi: günəşə tərəf işıqlanan duman; dərədə bir az sıx
  C.fog_fragment = `
  #ifdef USE_FOG
    float fogFactor = 1. - exp( - max( vFogDepth, 0. ) * fogDensity ); vec3 fogC = fogColor;
    #if ( defined( STANDARD ) || defined( LAMBERT ) ) && NUM_DIR_LIGHTS > 0
      float fogS = max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0. ); fogC += directionalLights[ 0 ].color * ( .016 * pow( fogS, 4. ) + .03 * pow( fogS, 24. ) );
    #endif
    gl_FragColor.rgb = max( mix( gl_FragColor.rgb, fogC, fogFactor ), vec3( 0. ) );
  #endif`;
  const V = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const tri = new THREE.Mesh(geo), sc = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); tri.frustumCulled = false; sc.add(tri);
  const pass = (fs, un, def) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + fs, uniforms: un, defines: def || {}, depthTest: false, depthWrite: false, toneMapped: false }), T = () => ({ value: null }), F = v => ({ value: v }), V2 = () => ({ value: new THREE.Vector2() });
  G.run = (m, rt) => { tri.material = m; G.r.setRenderTarget(rt); G.r.render(sc, oc); };
  G.init = r => {
    G.r = r; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false; G.ok = !!(r.extensions.get('EXT_color_buffer_float') || r.extensions.get('EXT_color_buffer_half_float'));
    G.ao = pass(`uniform highp sampler2D tD; uniform vec2 px, nf, tn, of; uniform float R;
      float lin(vec2 q){ float d=texture2D(tD,q).r*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)); }
      vec3 P(vec2 q){ q=(floor(q/px)+.5)*px; float z=lin(q); return vec3((q*2.-1.+of)*tn*z,-z); }
      void main(){ float d0=texture2D(tD,u).r; if(d0>=1.){ gl_FragColor=vec4(1.); return; } vec2 u0=u+px*.25; vec3 p=P(u0); float z=-p.z;
        vec3 a=P(u0+vec2(px.x,0.))-p, b=p-P(u0-vec2(px.x,0.)), c=P(u0+vec2(0.,px.y))-p, d=p-P(u0-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float ph=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2832, rad=min(R/z/tn.y*.5,.13), o=0.;
        for(int i=0;i<N;i++){ float t=(float(i)+.6)/float(N), an=ph+float(i)*2.39996; vec2 q=u+vec2(cos(an)*tn.y/tn.x,sin(an))*rad*t; vec3 v=P(q)-p; float l=length(v); o+=max(0.,dot(n,v)/(l+.001)-.09-.0004*z)*smoothstep(R*1.7,R*.35,l); }
        gl_FragColor=vec4(pow(clamp(1.-o*2.3/float(N),0.,1.),1.35),z,0.,1.); }`, { tD: T(), px: V2(), nf: V2(), tn: V2(), of: V2(), R: F(1.0) }, { N: 10 });
    G.blur = pass('uniform sampler2D tA; uniform vec2 px; void main(){ vec2 c=texture2D(tA,u).rg; float s=0.,w=0.; for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){ vec2 q=texture2D(tA,u+(vec2(i,j)+.5)*px).rg; float k=exp(-abs(q.g-c.g)*6./(1.+c.g*.12)); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/max(w,1e-4),c.g,0.,1.); }', { tA: T(), px: V2() });
    G.down = pass(`uniform sampler2D tA; uniform vec2 px; uniform float th; vec3 S(float a,float b){ return min(texture2D(tA,u+vec2(a,b)*px).rgb,vec3(60.)); }
      void main(){ vec3 c=S(0.,0.)*.125+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125+(S(-2.,-2.)+S(2.,-2.)+S(-2.,2.)+S(2.,2.))*.03125+(S(0.,-2.)+S(0.,2.)+S(-2.,0.)+S(2.,0.))*.0625; if(th>0.){ float l=max(c.r,max(c.g,c.b)); c*=max(0.,l-th)/max(l,1e-4); c/=1.+l*.04; } gl_FragColor=vec4(c,1.); }`, { tA: T(), px: V2(), th: F(0) });
    G.up = pass('uniform sampler2D tA; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++) c+=texture2D(tA,u+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)))/16.; gl_FragColor=vec4(c*.85,1.); }', { tA: T(), px: V2() });
    // hurt: zərbə alanda kənarlar qaralır-qızarır; slow: ağır an (rəng solur); fl: ağız alovundan ani işıq
    G.fin = pass(`uniform sampler2D tA,tO,tB; uniform highp sampler2D tD; uniform vec2 px,nf; uniform float ex,ao,bl,t,sat,hurt,low,slow; uniform vec3 warm;
      float lin(float d){ d=d*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)); }
      vec3 agx(vec3 v){ const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
        v=A*v; v=clamp(log2(max(v,1e-10)),-12.47393,4.026069); v=(v+12.47393)/16.5; vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
        v=pow(max(v,0.),vec3(1.24)); float l=dot(v,vec3(.2126,.7152,.0722)); v=l+sat*(1.-.55*slow)*(v-l); return I*v; }
      void main(){ float d=texture2D(tD,u).r; vec2 q=u-.5; vec2 of=q*dot(q,q)*(hurt*.022+low*.006); vec3 c; if(hurt+low>.01) c=vec3(texture2D(tA,u-of).r,texture2D(tA,u).g,texture2D(tA,u+of).b); else c=texture2D(tA,u).rgb;
      #ifdef SHARP
        { vec3 n=texture2D(tA,u+vec2(0.,px.y)).rgb+texture2D(tA,u-vec2(0.,px.y)).rgb+texture2D(tA,u+vec2(px.x,0.)).rgb+texture2D(tA,u-vec2(px.x,0.)).rgb; vec3 h=c-n*.25; c=max(c+clamp(h,-c*.35,c*.35)*.35,0.); }
      #endif
        if(ao>0.){ float a=mix(texture2D(tO,u).r,1.,smoothstep(70.,220.,lin(d))); c*=mix(vec3(1.),mix(vec3(a),vec3(1.),vec3(.1,.07,.04)*(1.-a)),ao); }
        c+=texture2D(tB,u).rgb*bl; float r2=dot(q,q); c*=ex*warm; c*=1.-r2*(.42+slow*.5); float hv=smoothstep(.08,.46,r2)*(hurt*.85+low*.55); c=mix(c,vec3(.10,.004,.002)*(.4+dot(c,vec3(.3))),hv); c=clamp(agx(c),0.,1.);
        float g=fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*(.014+.006*(1.-c)); gl_FragColor=vec4(c,1.); }`,
      { tA: T(), tO: T(), tB: T(), tD: T(), px: V2(), nf: V2(), ex: F(1), ao: F(.9), bl: F(.06), t: F(0), sat: F(1.2), hurt: F(0), low: F(0), slow: F(0), warm: F(new THREE.Color(1, 1, 1)) });
    const one = a => { const t = new THREE.DataTexture(new Uint8Array(a), 1, 1); t.needsUpdate = true; return t; }; G.white = one([255, 255, 255, 255]); G.black = one([0, 0, 0, 255]);
  };
  G.free = () => { for (const k of ['rt', 'aoA', 'aoB', 0, 1, 2, 3, 4, 5]) { const t = G[k]; if (t) { t.depthTexture?.dispose(); t.dispose(); G[k] = null; } } };
  G.setup = (w, h, q) => {
    G.free(); G.w = w; G.h = h; G.q = q; const o = { type: G.ok ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    G.rt = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, depthTexture: dt, samples: q.ss }); if (q.ao) { const x = Math.max(2, w >> 1), y = Math.max(2, h >> 1); G.aoA = new THREE.WebGLRenderTarget(x, y, o); G.aoB = new THREE.WebGLRenderTarget(x, y, o); }
    G.nb = q.bloom; for (let i = 0; i < G.nb; i++) G[i] = new THREE.WebGLRenderTarget(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)), o);
    const D = q.sharp ? { SHARP: 1 } : {}; if (JSON.stringify(G.fin.defines) !== JSON.stringify(D)) { G.fin.defines = D; G.fin.needsUpdate = true; }
  };
  G.begin = () => { G.r.info.reset(); G.r.setRenderTarget(G.rt); G.r.clear(); };
  G.end = cam => {
    const r = G.r, q = G.q, U = G.fin.uniforms, pe = cam.projectionMatrix.elements;
    if (q.ao) { const m = G.ao.uniforms; m.nf.value.set(cam.near, cam.far); m.tn.value.set(1 / pe[0], 1 / pe[5]); m.of.value.set(pe[8], pe[9]); m.tD.value = G.rt.depthTexture; m.px.value.set(1 / G.w, 1 / G.h); G.run(G.ao, G.aoA); G.blur.uniforms.tA.value = G.aoA.texture; G.blur.uniforms.px.value.set(2 / G.w, 2 / G.h); G.run(G.blur, G.aoB); }
    if (G.nb) { let s = G.rt; for (let i = 0; i < G.nb; i++) { const d = G.down.uniforms; d.tA.value = s.texture; d.px.value.set(1 / s.width, 1 / s.height); d.th.value = i ? 0 : G.thr || 1.6; G.run(G.down, G[i]); s = G[i]; }
      r.autoClear = false; G.up.blending = THREE.CustomBlending; G.up.blendSrc = THREE.OneFactor; G.up.blendDst = THREE.OneFactor; for (let i = G.nb - 1; i > 0; i--) { G.up.uniforms.tA.value = G[i].texture; G.up.uniforms.px.value.set(1 / G[i].width, 1 / G[i].height); G.run(G.up, G[i - 1]); } }
    U.nf.value.set(cam.near, cam.far); U.tD.value = G.rt.depthTexture; U.tA.value = G.rt.texture; U.tO.value = q.ao ? G.aoB.texture : G.white; U.tB.value = G.nb ? G[0].texture : G.black; U.px.value.set(1 / G.w, 1 / G.h); U.ao.value = q.ao ? .95 : 0; U.bl.value = G.nb ? G.bloomK || .05 : 0; U.t.value = N.U.time.value % 600; U.ex.value = G.ex || 1; G.run(G.fin, null);
  };
}
