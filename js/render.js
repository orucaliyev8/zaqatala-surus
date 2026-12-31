// Render boru xətti: HDR kadr, iki kaskadlı kölgə, SSAO, bloom, hərəkət bulanıqlığı, AgX ton xəritəsi
const Gfx = { U: { sunVis: 1 } };
{
  const C = THREE.ShaderChunk, G = Gfx;
  const rep = (k, a, b) => { if (!C[k].includes(a)) throw new Error('chunk ' + k); C[k] = C[k].replace(a, b); };

  // ---------- iki kaskad: 0 yaxın, 1 uzaq; işığı yalnız 0-cı lampa verir
  {
    const s = C.lights_fragment_begin, i0 = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), i1 = s.indexOf('#if ( NUM_RECT_AREA_LIGHTS'), old = s.slice(i0, i1);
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
    ` + s.slice(i1);
  }
  // ---------- hava perspektivi: günəşə tərəf işıqlanan duman
  C.fog_fragment = `
  #ifdef USE_FOG
    float fogFactor = 1. - exp( - max( vFogDepth, 0. ) * fogDensity ); /* üçbucaq kənarında məsafə mənfi çıxa bilir */ vec3 fogC = fogColor;
    #if ( defined( STANDARD ) || defined( LAMBERT ) ) && NUM_DIR_LIGHTS > 0
      float fogS = max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0. ); fogC += directionalLights[ 0 ].color * ( .016 * pow( fogS, 4. ) + .03 * pow( fogS, 24. ) );
    #endif
    gl_FragColor.rgb = max( mix( gl_FragColor.rgb, fogC, fogFactor ), vec3( 0. ) );
  #endif`;

  // ---------- tam ekran keçidləri
  const V = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const tri = new THREE.Mesh(geo), sc = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); tri.frustumCulled = false; sc.add(tri);
  const pass = (fs, un, def) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + fs, uniforms: un, defines: def || {}, depthTest: false, depthWrite: false, toneMapped: false });
  const T = () => ({ value: null }), F = v => ({ value: v }), V2 = () => ({ value: new THREE.Vector2() });
  G.run = (m, rt) => { tri.material = m; G.r.setRenderTarget(rt); G.r.render(sc, oc); };

  G.init = function (r) {
    G.r = r; { const sm = r.shadowMap, f = sm.render; let k = 0; const D = [0, 1].map(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
      // çoxlu nüsxəli obyektin öz kölgə materialı var: bir material iki növ obyekt arasında gedib-gəlsə, hər kadrda yenidən seçilir
      G.inst = sc => sc.traverse(o => { if (o.isInstancedMesh && o.castShadow && !o.customDepthMaterial && !Array.isArray(o.material) && !o.material.alphaMap && !(o.material.alphaTest > 0) && !o.material.clippingPlanes) o.customDepthMaterial = D[o.instanceColor ? 1 : 0]; });
      sm.render = (...a) => { if (!a[0].length) return; if (!(k++ % 40)) G.inst(a[1]); CarModel.shM.visible = true; try { f.apply(sm, a); } finally { CarModel.shM.visible = false; } }; } r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false; G.ok = !!(r.extensions.get('EXT_color_buffer_float') || r.extensions.get('EXT_color_buffer_half_float'));
    G.ao = pass(`uniform highp sampler2D tD; uniform vec2 px, nf, tn, of; uniform float R;
      float lin(vec2 q){ float d=texture2D(tD,q).r*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)); }
      vec3 P(vec2 q){ q=(floor(q/px)+.5)*px; float z=lin(q); return vec3((q*2.-1.+of)*tn*z,-z); }
      void main(){ float d0=texture2D(tD,u).r; if(d0>=1.){ gl_FragColor=vec4(1.); return; } vec2 u0=u+px*.25; vec3 p=P(u0); float z=-p.z;
        vec3 a=P(u0+vec2(px.x,0.))-p, b=p-P(u0-vec2(px.x,0.)), c=P(u0+vec2(0.,px.y))-p, d=p-P(u0-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float ph=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2832, rad=min(R/z/tn.y*.5,.13), o=0.;
        for(int i=0;i<N;i++){ float t=(float(i)+.6)/float(N), an=ph+float(i)*2.39996; vec2 q=u+vec2(cos(an)*tn.y/tn.x,sin(an))*rad*t; vec3 v=P(q)-p; float l=length(v); o+=max(0.,dot(n,v)/(l+.001)-.09-.0004*z)*smoothstep(R*1.7,R*.35,l); }
        gl_FragColor=vec4(pow(clamp(1.-o*2.3/float(N),0.,1.),1.35),z,0.,1.); }`, { tD: T(), px: V2(), nf: V2(), tn: V2(), of: V2(), R: F(1.1) }, { N: 10 });
    G.blur = pass(`uniform sampler2D tA; uniform vec2 px; void main(){ vec2 c=texture2D(tA,u).rg; float s=0.,w=0.; for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){ vec2 q=texture2D(tA,u+(vec2(i,j)+.5)*px).rg; float k=exp(-abs(q.g-c.g)*6./(1.+c.g*.12)); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/max(w,1e-4),c.g,0.,1.); }`, { tA: T(), px: V2() });
    G.down = pass(`uniform sampler2D tA; uniform vec2 px; uniform float th; vec3 S(float a,float b){ return min(texture2D(tA,u+vec2(a,b)*px).rgb,vec3(60.)); }
      void main(){ vec3 c=S(0.,0.)*.125+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125+(S(-2.,-2.)+S(2.,-2.)+S(-2.,2.)+S(2.,2.))*.03125+(S(0.,-2.)+S(0.,2.)+S(-2.,0.)+S(2.,0.))*.0625; if(th>0.){ float l=max(c.r,max(c.g,c.b)); c*=max(0.,l-th)/max(l,1e-4); c/=1.+l*.04; } gl_FragColor=vec4(c,1.); }`, { tA: T(), px: V2(), th: F(0) });
    G.up = pass(`uniform sampler2D tA,tB; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++) c+=texture2D(tA,u+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)))/16.; gl_FragColor=vec4(texture2D(tB,u).rgb+c*.85,1.); }`, { tA: T(), tB: T(), px: V2() });
    G.fin = pass(`uniform sampler2D tA,tO,tB,tN; uniform highp sampler2D tD; uniform mat4 cw; uniform float gls,gC[10],gT; uniform mat4 gB; uniform vec4 gO,gL,gW[2],gD,gK; uniform float gP; uniform vec3 gH,gE; uniform vec2 px,nf,tn,of; uniform float ex,ao,bl,mb,wet,t,sat,sharp; uniform mat4 pv; uniform vec3 warm;
      float lin(float d){ d=d*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)); }
      vec3 agx(vec3 v){ const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
        v=A*v; v=clamp(log2(max(v,1e-10)),-12.47393,4.026069); v=(v+12.47393)/16.5; vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
        float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.24)); l=dot(v,vec3(.2126,.7152,.0722)); v=l+sat*(v-l); return I*v; }
      vec3 VP(vec2 q){ float z=lin(texture2D(tD,q).r); return vec3((q*2.-1.+of)*tn*z,-z); }
      vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
      // yan şüşələr: ekran üstü damcılar; .xy sınma, .z kənar kölgəsi
      vec3 cell(vec2 q,float s,float P,float T,float A,float on,float k){ vec2 g=q*s, id=floor(g), r=h2(id+k*37.); float per=P*(.6+r.x), ph=T/per+r.y, tl=fract(ph)*per, h=h2(id+floor(ph)*1.7+k).x; vec2 e=fract(g)-.5-(r-.5)*.52; e.y*=.84; float R=(.12+.20*r.x)*smoothstep(0.,.10,tl)*(.7+.3*smoothstep(0.,per*.5,tl))*smoothstep(per,per*.86,tl), l=length(e), m=step(h,on)*step(tl,A)*smoothstep(R,R*.72,l); return vec3(e/max(R,.01)*m,m*smoothstep(R*.42,R,l)); }
      vec3 drops(vec2 q,float T,float A,float on){ vec3 a=cell(q,64.,9.,T,A,on*1.15,0.), b=cell(q,37.,7.,T,A,on*.85,1.); vec3 o=vec3(a.xy*.016+b.xy*.034,max(a.z,b.z));
        vec2 g=vec2(q.x*17.,q.y*5.); float cx=floor(g.x), rx=h2(vec2(cx,7.)).x; g.y+=T*(.20+.55*rx)+rx*9.; vec2 id=vec2(cx,floor(g.y)), r=h2(id), f=fract(g)-.5; float wx=(r.x-.5)*.6+sin(q.y*46.+r.y*6.)*.07; vec2 e=vec2((f.x-wx)/17.,(f.y+.30)/5.); float R=.0042+.0026*r.y, l=length(e*vec2(1.,.75)), n=step(r.y,on*.55)*smoothstep(.5,1.6,A), m=n*smoothstep(R,R*.72,l), tr=n*smoothstep(.0018,.0008,abs(e.x))*step(0.,e.y)*smoothstep(.13,.0,e.y);
        o.xy+=e/R*m*.030+vec2(e.x*7.,0.)*tr; o.z=max(o.z,m*smoothstep(R*.42,R,l)); return o; }
      ${Zede.CRK}
      float gh(vec2 p){ float a=p.x*p.x,b=p.y*p.y; return gC[0]+gC[1]*p.x+gC[2]*p.y+gC[3]*a+gC[4]*p.x*p.y+gC[5]*b+gC[6]*a*p.y+gC[7]*a*a+gC[8]*b*p.y+gC[9]*a*b; }
      // nöqtə neçə saniyə əvvəl silinib; -1: silən bura çatmır
      float wiped(vec2 p){ float A=-1.; for(int i=0;i<2;i++){ vec4 w=gW[i]; vec2 e=p-vec2(w.x,gP); float r=length(e), f=(atan(e.y,e.x)-w.z)/(w.w-w.z); if(r<w.y*.10||r>w.y||f<0.||f>1.) continue; float p1=acos(1.-2.*f)/6.28318, a=gL.y>=1.-p1?gL.y-1.+p1:gL.y>=p1?gL.y-p1:gL.y+p1+gL.z/gL.w; a*=gL.w; A=A<0.?a:min(A,a); } return A; }
      mat4 viewM(mat4 m){ return mat4(m[0][0],m[1][0],m[2][0],0.,m[0][1],m[1][1],m[2][1],0.,m[0][2],m[1][2],m[2][2],0.,0.,0.,0.,1.); }
      void main(){ float d=texture2D(tD,u).r, dk=0., ly=0., fa=0.; vec2 uu=u; vec3 fc=vec3(0.), fk=vec3(0.); float ck=0.;
        if(gls>.5){ float ld=lin(d); vec3 ro=gB[3].xyz, rd=mat3(gB)*vec3((u*2.-1.+of)*tn,-1.); vec2 a=ro.yz-gO.xy; vec3 O=vec3(ro.x,dot(a,gO.zw),a.x*gO.w-a.y*gO.z), Q=vec3(rd.x,dot(rd.yz,gO.zw),rd.y*gO.w-rd.z*gO.z); float tt=-O.z/Q.z; vec2 g=O.xy+Q.xy*tt; float U=gE.x>.9?gE.x:.75; for(int i=0;i<3;i++){ tt=(gh(clamp(g,vec2(-U,-.05),vec2(U,gL.x+.03)))-O.z)/Q.z; g=O.xy+Q.xy*tt; }
          bool ws=tt>.05&&g.y>-.06&&g.y<gL.x+.04&&abs(g.x)<min(U+.03,gE.x+g.y*(gE.y+g.y*gE.z)+.018); vec3 q=vec3(0.);
          vec3 kr=ws&&ld>tt*1.03&&gK.z>0.?crk(g-gK.xy,gK.z,gK.w,tN):vec3(0.);
          if(ws&&ld>tt*1.03){ float A=wiped(g), W=A<0.?999.:A, inn=A<0.?0.:1., n1=texture2D(tN,g*1.7+.3).r, n2=texture2D(tN,g*6.3).r;
            float bt=smoothstep(.03,.16,g.y); if(gls<1.5) q=drops(g,gT,W,.72)*bt; else { if(gD.z>.02) q=drops(g,gT,W+.2,.75*gD.z)*bt;
              float du=mix(gD.y,gD.x,inn), ar=0.; for(int i=0;i<2;i++){ float r=length(g-vec2(gW[i].x,-.045)); ar+=smoothstep(.012,.0,abs(r-gW[i].y))*step(gW[i].z,atan(g.y+.045,g.x-gW[i].x)); } fa=du*(.12+.26*smoothstep(.36,.66,n1*.6+n2*.4))+ar*.10*(1.-gD.x)*gD.y; fc=gH*vec3(.62,.54,.42);
              if(gls<2.5){ fa*=.45; fc=gH*.8; float e=smoothstep(.16,.0,g.y)*.8+smoothstep(gL.x-.13,gL.x,g.y)*.5+smoothstep(.52,.74,abs(g.x))*.7, sn=(1.-inn)*smoothstep(.62,.80,e*.75+n1*.45+n2*.25)*.85; vec3 f=cell(g,58.,16.,gT,W,mix(.10,.30,gD.w),5.); float fl=smoothstep(.0,.6,length(f.xy)+f.z)*.55; sn=max(sn,fl); fa=max(fa,sn); fc=mix(fc,gH*1.05+.004,step(.01,sn)); } } }
          else if(!ws&&gls<1.5&&ld>1.3) q=drops(vec2(u.x*tn.x/tn.y,u.y)*.62,gT,99.,.6);
          q.xy+=(vec2(kr.z,fract(kr.z*7.3))-.5)*.007*step(.001,kr.z)+kr.y*(texture2D(tN,g*13.).r-.5)*.03; ck=max(kr.x*.62,kr.y*.72); fk=gH*(.55+.9*texture2D(tN,g*31.).r);
          uu=clamp(u-q.xy,px,1.-px); dk=q.z; ly=clamp(q.y,-.045,.045); if(lin(texture2D(tD,uu).r)<max(tt*1.04,.9)) uu=u; }
        vec3 c=texture2D(tA,uu).rgb*(1.-.55*dk)*(1.-ly*11.); c=mix(mix(c,fc,fa),fk,ck);
      #ifdef SSR
        if(wet>0.&&d<1.){ vec3 p=VP(u); float z=-p.z; if(z>1.7&&z<120.){ vec3 a=VP(u+vec2(px.x,0.))-p, b=p-VP(u-vec2(px.x,0.)), e=VP(u+vec2(0.,px.y))-p, f=p-VP(u-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(e.z)<abs(f.z)?e:f)), up=normalize((vec4(0.,1.,0.,0.)*cw).xyz); float fl=smoothstep(.955,.992,dot(n,up));
          if(fl>0.){ vec3 W=(cw*vec4(p,1.)).xyz; float pu=smoothstep(.44,.62,texture2D(tN,W.xz*.037).r*.62+texture2D(tN,W.xz*.21).r*.38), gr=mix(.055,.012,pu); vec2 jt=(h2(floor(gl_FragCoord.xy)+floor(fract(t)*7.)*3.)-.5); vec3 nn=normalize(up+(mat3(viewM(cw))*vec3(jt.x*gr*.35,0.,jt.y*gr*.35))), v=normalize(p), r=reflect(v,nn); float F=.03+.97*pow(1.-max(dot(-v,nn),0.),5.); vec3 hit=vec3(0.); float hw=0., st=.35+jt.x*.2;
            for(int i=0;i<22;i++){ vec3 q=p+r*st; if(q.z>-nf.x) break; vec2 s=(q.xy/-q.z/tn-of+1.)*.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) break; float zs=lin(texture2D(tD,s).r), dz=-q.z-zs; if(dz>0.&&dz<.5+st*.32){ vec2 ed=min(s,1.-s); hit=min(texture2D(tA,s).rgb,vec3(20.)); hw=smoothstep(0.,.08,min(ed.x,ed.y)); break; } st*=1.27; }
            c=mix(c,hit,hw*F*fl*mix(.30,.92,pu)*smoothstep(120.,60.,z)*wet); } } }
      #endif
      #ifdef MB
        if(mb>0.&&d<1.){ float z=lin(d); vec4 q=pv*vec4((u*2.-1.+of)*tn*z,-z,1.); vec2 v=(u-(q.xy/q.w*.5+.5))*mb*smoothstep(7.,16.,z); float l=length(v); if(l>.0015){ v*=min(1.,.045/l); float ph=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); for(int i=1;i<7;i++) c+=texture2D(tA,u+v*((float(i)+ph)/7.-.5)).rgb; c/=7.; } }
      #endif
      #ifdef SHARP
        { vec3 n=texture2D(tA,uu+vec2(0.,px.y)).rgb+texture2D(tA,uu-vec2(0.,px.y)).rgb+texture2D(tA,uu+vec2(px.x,0.)).rgb+texture2D(tA,uu-vec2(px.x,0.)).rgb; vec3 h=c-n*.25; c=max(c+clamp(h,-c*.35,c*.35)*sharp*(1.-fa),0.); }
      #endif
        if(ao>0.){ float a=mix(texture2D(tO,u).r,1.,smoothstep(90.,300.,lin(d))); c*=mix(vec3(1.),mix(vec3(a),vec3(1.),vec3(.1,.07,.04)*(1.-a)),ao); }
        c+=texture2D(tB,u).rgb*bl; c*=ex*warm; vec2 q=u-.5; c*=1.-dot(q,q)*.42; c=agx(c); c=clamp(c,0.,1.); // AgX çıxışı artıq ekran əyrisindədir
        float g=fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*(.014+.006*(1.-c)); gl_FragColor=vec4(c,1.); }`,
      { tA: T(), tO: T(), tB: T(), tD: T(), px: V2(), nf: V2(), tn: V2(), of: V2(), ex: F(1), ao: F(.9), bl: F(.06), mb: F(0), wet: F(0), gls: F(0), gC: F(new Array(10).fill(0)), gT: F(0), gB: F(new THREE.Matrix4()), gO: F(new THREE.Vector4()), gL: F(new THREE.Vector4()), gP: F(-.045), gW: F([new THREE.Vector4(), new THREE.Vector4()]), gD: F(new THREE.Vector4()), gK: F(new THREE.Vector4()), gH: F(new THREE.Vector3()), gE: F(new THREE.Vector3(.7, 0, 0)), cw: F(new THREE.Matrix4()), tN: T(), t: F(0), sat: F(1.18), sharp: F(.35), pv: F(new THREE.Matrix4()), warm: F(new THREE.Color(1, 1, 1)) });
    G.pm = new THREE.Matrix4(); G.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); G.white.needsUpdate = true; G.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); G.black.needsUpdate = true;
  };
  // maşının ətrafı: hər kadrda kubun bir üzü çəkilir, lakda və şüşədə görünür
  G.probeInit = () => { const rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(.4, 260, rt); cc.coordinateSystem = G.r.coordinateSystem; cc.updateCoordinateSystem(); G.probe = { rt, cc, i: 0 }; const b = new Uint8Array([0, 0, 0, 255]), z = () => { const t = new THREE.DataTexture(b, 1, 1); t.needsUpdate = true; return t; }; G.probe.none = new THREE.CubeTexture(Array.from({ length: 6 }, z)); G.probe.none.needsUpdate = true; CarModel.ref.tRef.value = rt.texture; CarModel.ref.tRear.value = G.white; };
  // oyunçu maşını gizlədilir, amma farası yanılı qalır: işıqların sayı dəyişsə bütün şeyderlər yenidən tərcümə olunardı
  const parts = h => { const o = []; const f = g => { for (const c of g.children) { if (c.isLight || c.isLightHolder) continue; let l = false; c.traverse(q => { if (q.isLight) l = true; }); if (l && !c.isMesh) f(c); else if (c.visible) o.push(c); } }; for (const g of h) { let l = false; g.traverse(q => { if (q.isLight) l = true; }); if (l) f(g); else if (g.visible) o.push(g); } return o; };
  // arxa görüntü: salon kamerasında güzgülər üçün
  G.rearStep = function (scene, mdl, hide) { const r = G.r, f = CarModel.ref; if (!G.rear) { G.rear = { rt: new THREE.WebGLRenderTarget(640, 224, { type: THREE.HalfFloatType, samples: 2 }), cam: new THREE.PerspectiveCamera(30, 640 / 224, .3, 900) }; } const c = G.rear.cam; mdl.body.updateMatrixWorld(true); c.position.set(0, mdl.eye[1] + .05, .3).applyMatrix4(mdl.body.matrixWorld); c.quaternion.setFromRotationMatrix(mdl.body.matrixWorld).multiply(G.rear.q || (G.rear.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.03, Math.PI, 0, 'YXZ')))); c.updateMatrixWorld();
    const hid = parts(hide); for (const h of hid) h.visible = false; f.uRearOn.value = 0; f.tRear.value = G.white; r.shadowMap.autoUpdate = false; r.setRenderTarget(G.rear.rt); r.clear(); Sky.render(c); r.render(scene, c); r.shadowMap.autoUpdate = true; r.setRenderTarget(null); for (const h of hid) h.visible = true; f.tRear.value = G.rear.rt.texture; f.uRear.value.multiplyMatrices(c.projectionMatrix, G.rear.m4 = new THREE.Matrix4().extractRotation(c.matrixWorldInverse)); f.uRearOn.value = 1; };
  // MirrorCam: hər addımda bir ekranın bir hissəsi çəkilir (üstdə uzaq görünüş, altda geniş bucaq)
  G.camStep = function (scene, mdl, hide) {
    const r = G.r, K = G.mc || (G.mc = { n: 0, cam: new THREE.PerspectiveCamera(24, .8, .25, 700), e: new THREE.Euler(0, 0, 0, 'YXZ'), q: new THREE.Quaternion() }), k = K.n++ % 6, i = [0, 1, 0, 1, 0, 1][k], wide = k > 3, rt = CarModel.camRT(i), sg = i ? 1 : -1, W = rt.width, H = rt.height, h0 = Math.round(H * .335), c = K.cam; mdl.body.updateMatrixWorld(true); c.fov = wide ? 62 : 25; c.aspect = W / (wide ? h0 : H - h0 - 4); c.updateProjectionMatrix(); c.position.set(sg * 1.42, 3.10, -1.95).applyMatrix4(mdl.body.matrixWorld); K.e.set(wide ? -.52 : -.10, Math.PI + sg * (wide ? .10 : .045), 0); c.quaternion.setFromRotationMatrix(mdl.body.matrixWorld).multiply(K.q.setFromEuler(K.e)); c.updateMatrixWorld();
    const hid = parts(hide), ex = mdl.ext.children.filter(m => m.visible && !/^(paint|plas|dark)$/.test(m.userData.k || '')).concat(mdl.body.children.filter(m => m !== mdl.ext && m.visible && !m.isLight && m !== mdl.spot.target)); for (const h of hid) h.visible = false; for (const h of ex) h.visible = false; const f = CarModel.ref; f.uRearOn.value = 0; f.tRear.value = G.white; r.shadowMap.autoUpdate = false; rt.viewport.set(0, wide ? 0 : h0 + 4, W, wide ? h0 : H - h0 - 4); rt.scissor.copy(rt.viewport); rt.scissorTest = true; r.setRenderTarget(rt); r.clear(); Sky.render(c); r.render(scene, c); r.shadowMap.autoUpdate = true; r.setRenderTarget(null); for (const h of hid) h.visible = true; for (const h of ex) h.visible = true;
  };
  G.probeStep = function (scene, x, y, z, hide) { const p = G.probe, r = G.r, c = p.cc.children[p.i % 6]; if (p.i === 0) CarModel.ref.uRef.value = 0; p.cc.position.set(x, y, z); p.cc.updateMatrixWorld(true); const hid = parts(hide); for (const h of hid) h.visible = false; const u = CarModel.ref.uRef.value; CarModel.ref.uRef.value = 0; CarModel.ref.tRef.value = p.none; r.shadowMap.autoUpdate = false; r.setRenderTarget(p.rt, p.i % 6); r.clear(); Sky.render(c, true); r.render(scene, c); r.shadowMap.autoUpdate = true; r.setRenderTarget(null); for (const h of hid) h.visible = true; CarModel.ref.tRef.value = p.rt.texture; CarModel.ref.uRef.value = ++p.i >= 6 ? 1 : u; };
  // yeni həndəsə və şəkil GPU-ya əvvəlcədən, növbə ilə göndərilir; kamera dönəndə kadr ilişmir
  { const sc = new THREE.Scene(), cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mt = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide }); let rt; sc.matrixWorldAutoUpdate = false;
    G.push = o => { if (!o.geometry || !G.r) return; const m = o.material, f = o.frustumCulled, v = o.visible, p = o.parent, r = G.r, a = r.shadowMap.autoUpdate, t = r.getRenderTarget(); rt = rt || new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }); o.material = mt; o.frustumCulled = false; o.visible = true; sc.children[0] = o; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.render(sc, cm); r.setRenderTarget(t); r.shadowMap.autoUpdate = a; sc.children.length = 0; o.material = m; o.frustumCulled = f; o.visible = v; o.parent = p; };
    G.pushTex = t => { if (G.r) G.r.initTexture(t); };
    // böyük şəkil GPU-ya zolaq-zolaq gedir (bir kadrda bir neçə zolaq), mipmap sonda qurulur
    G.strips = function* (src, srgb, ani, w = src.width, h = src.height, flip = false) {
      const t = new THREE.FramebufferTexture(w, h), H = 128, c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), k = src.height / h, p = new THREE.Vector2(); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = flip; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = ani; t.generateMipmaps = true; G.r.initTexture(t); t.generateMipmaps = false; c.width = w; c.height = H; x.imageSmoothingQuality = 'high'; yield;
      for (let y = 0; y < h; y += H) { const n = Math.min(H, h - y); if (n !== c.height) c.height = n; x.drawImage(src, 0, (flip ? h - y - n : y) * k, src.width, n * k, 0, 0, w, n); if (y + n >= h) { yield; t.generateMipmaps = true; } p.set(0, y); G.r.copyTextureToTexture(p, { image: c }, t); yield; }
      c.width = c.height = 1; return t;
    };
    // generatoru oyunun kadrları arasında, hər dəfə `ms` qədər işlədir
    G.slow = async (g, ms = 3) => { let r, t = performance.now(); while (!(r = g.next()).done) if (performance.now() - t > ms) { await new Promise(r => setTimeout(r, G.run ? 20 : 0)); t = performance.now(); } return r.value; }; }
  // yükləmə pərdəsi arxasında bütün şeyderlər tərcümə olunur və bir dəfə çəkilir ki, sürəndə kadr dayanmasın
  G.warm = async (scene, cam) => {
    const r = G.r, rt = G.wrt = G.wrt || new THREE.WebGLRenderTarget(32, 32, { type: G.ok ? THREE.HalfFloatType : THREE.UnsignedByteType }), keep = [], T = r.shadowMap; if (G.dead) return;
    r.setRenderTarget(rt); try { await Promise.race([r.compileAsync(scene, cam), new Promise(f => setTimeout(f, 20000))]); } catch (e) { console.warn(e); } if (G.dead) return;
    for (const l of [Sky.sun2]) if (l.castShadow) l.shadow.needsUpdate = true;
    scene.traverse(o => { if (o === scene || o.isLight) return; let p = o; while (p && !p.isLight) p = p.parent; if (p) return; keep.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); T.autoUpdate = true;
    try { r.setRenderTarget(rt); r.clear(); Sky.render(cam); r.render(scene, cam); } finally { for (const [o, v, f] of keep) { o.visible = v; o.frustumCulled = f; } }
    G.begin(); Sky.render(cam); r.render(scene, cam); G.end(cam, 0); G.first = true;
  };
  G.free = () => { for (const k of ['rt', 'aoA', 'aoB', ...Array(6).keys()]) { const t = G[k]; if (t) { t.depthTexture?.dispose(); t.dispose(); G[k] = null; } } };
  // q: {ss: MSAA, ao, bloom, mb}
  G.setup = function (w, h, q) {
    G.free(); G.w = w; G.h = h; G.q = q; const o = { type: G.ok ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); G.rt = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, depthTexture: dt, samples: q.ss });
    if (q.ao) { const a = { ...o, type: THREE.HalfFloatType }; const x = Math.max(2, w >> 1), y = Math.max(2, h >> 1); G.aoA = new THREE.WebGLRenderTarget(x, y, a); G.aoB = new THREE.WebGLRenderTarget(x, y, a); if (G.ao.defines.N !== q.ao) { G.ao.defines.N = q.ao; G.ao.needsUpdate = true; } }
    G.nb = q.bloom; for (let i = 0; i < G.nb; i++) G[i] = new THREE.WebGLRenderTarget(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)), o); G.ups = [];
    const D = {}; if (q.mb) D.MB = 1; if (q.sharp) D.SHARP = 1; if (q.ao) D.SSR = 1; if (JSON.stringify(G.fin.defines) !== JSON.stringify(D)) { G.fin.defines = D; G.fin.needsUpdate = true; } G.first = true;
  };
  G.begin = () => { G.r.info.reset(); G.r.setRenderTarget(G.rt); G.r.clear(); };
  G.end = function (cam, dt) {
    const r = G.r, q = G.q, U = G.fin.uniforms, pe = cam.projectionMatrix.elements; const setD = m => { m.uniforms.nf.value.set(cam.near, cam.far); m.uniforms.tn.value.set(1 / pe[0], 1 / pe[5]); m.uniforms.of.value.set(pe[8], pe[9]); m.uniforms.tD.value = G.rt.depthTexture; };
    const ao = q.ao && G.aoOn !== 0; if (ao) { setD(G.ao); G.ao.uniforms.px.value.set(1 / G.w, 1 / G.h); G.run(G.ao, G.aoA); G.blur.uniforms.tA.value = G.aoA.texture; G.blur.uniforms.px.value.set(2 / G.w, 2 / G.h); G.run(G.blur, G.aoB); }
    if (G.nb) { let s = G.rt; for (let i = 0; i < G.nb; i++) { G.down.uniforms.tA.value = s.texture; G.down.uniforms.px.value.set(1 / s.width, 1 / s.height); G.down.uniforms.th.value = i ? 0 : G.thr || 1.6; G.run(G.down, G[i]); s = G[i]; }
      r.autoClear = false; G.up.blending = THREE.CustomBlending; G.up.blendSrc = THREE.OneFactor; G.up.blendDst = THREE.OneFactor; for (let i = G.nb - 1; i > 0; i--) { G.up.uniforms.tB.value = G.black; G.up.uniforms.tA.value = G[i].texture; G.up.uniforms.px.value.set(1 / G[i].width, 1 / G[i].height); G.run(G.up, G[i - 1]); } }
    setD(G.fin); U.tA.value = G.rt.texture; U.tO.value = ao ? G.aoB.texture : G.white; U.tB.value = G.nb ? G[0].texture : G.black; U.px.value.set(1 / G.w, 1 / G.h); U.ao.value = ao ? .95 : 0; U.bl.value = G.nb ? G.bloomK || .05 : 0; U.t.value = performance.now() * .001 % 600; U.wet.value = Sky.wet ? 1 : 0; U.cw.value.copy(cam.matrixWorld); U.tN.value = World.U.noise.value; U.ex.value = G.ex || 1;
    // pv: əvvəlki kadrın proyeksiyası × indiki kameradan dünyaya
    U.mb.value = q.mb && G.mbOn !== 0 && !G.first && dt > 0 && dt < .09 ? Math.min(1, .5 * (1 / 60) / dt * 1.2) : 0; U.pv.value.multiplyMatrices(G.pm, cam.matrixWorld); G.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); G.first = false; G.run(G.fin, null);
  };
}
