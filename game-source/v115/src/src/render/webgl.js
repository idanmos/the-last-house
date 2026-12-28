function hardware(gl){
 const vs='#version 300 es\nprecision highp float;\n';
 function shader(tp,code){
  let s=gl.createShader(tp);gl.shaderSource(s,vs+code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
 }
 function prog(v,f){
  let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
//@include render/webgl/world-shader.js
//@include render/webgl/sky-shader.js
//@include render/webgl/post.js
//@include render/webgl/textures.js
//@include render/webgl/shadow-maps.js
//@include render/webgl/draw-lists.js

//@include render/webgl/city-buffers.js
//@include render/webgl/frame.js
}

;
