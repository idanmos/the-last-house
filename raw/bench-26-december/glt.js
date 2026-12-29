const createGL=require('gl');const gl=createGL(256,256,{createWebGL2Context:true,preserveDrawingBuffer:true});
console.log(!!gl, gl&&gl.getParameter(gl.VERSION), gl&&gl.getParameter(gl.RENDERER), gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getSupportedExtensions().length, gl instanceof (globalThis.WebGL2RenderingContext||Object));
console.log(gl.getSupportedExtensions().join(' '));
gl.clearColor(1,.5,0,1);gl.clear(gl.COLOR_BUFFER_BIT);const b=new Uint8Array(4);gl.readPixels(5,5,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);console.log(b);
