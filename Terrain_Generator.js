var gl, canvas, program;
var points=[];
var normals=[];
var objTans=[];

var near = -10;
var far = 10;
var radius = 1.5;
var postheta  = [0.0,0.0,0.0];
var lightheta  = [0.0,0.0,0.0];
var posthetaLoc, lighthetaLoc;

var dr = 5.0 * Math.PI/180.0;
var pAxis = -1;
var lAxis = -1;

var left = -3.0;
var right = 3.0;
var ytop = 3.0;
var bottom = -3.0;

var eye = vec3(0.0, 2.0, 3.0);
var at = vec3(0.0, 0.0, 0.0);
var up = vec3(0.0, 1.0, 0.0);
/*
var lightDirection = vec4(3.0, 0.0, 0.0, 0.0);
var lightAmbient = vec4(0.2, 0.2, 0.2, 1.0 );
var lightDiffuse = vec4( 1.0, 1.0, 1.0, 1.0 );
var lightSpecular = vec4( 1.0, 1.0, 1.0, 1.0 );

var materialAmbient = vec4( 0.8, 0.8, 0.8, 1.0 );
var materialDiffuse = vec4( 0.6, 0.6, 0.6, 1.0 );
var materialSpecular = vec4( 0.5, 0.5, 0.5, 1.0 );
var materialShininess = 5.0;
*/
var modelViewMatrix, projectionMatrix;
var modelViewMatrixLoc, projectionMatrixLoc;

var index = 0;

function generateTerrain(gridSize){ //격자 생성
    points = [];
    var size = 4.0; 

    for (var z = 0; z < gridSize; z++) {
        for (var x = 0; x < gridSize; x++) {
            var x0 = (x / gridSize - 0.5) * size;
            var x1 = ((x + 1) / gridSize - 0.5) * size;
            var z0 = (z / gridSize - 0.5) * size;
            var z1 = ((z + 1) / gridSize - 0.5) * size;

            
            var p00 = vec4(x0, 0.0, z0, 1.0);
            var p10 = vec4(x1, 0.0, z0, 1.0);
            var p01 = vec4(x0, 0.0, z1, 1.0);
            var p11 = vec4(x1, 0.0, z1, 1.0);

            points.push(p00, p01, p10);
            points.push(p10, p01, p11);
        }
    }
}

window.onload = function init(){
    canvas = document.getElementById("gl-canvas");
    gl = WebGLUtils.setupWebGL(canvas);
    if (!gl) { alert("WebGL isn't available"); }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.8, 0.8, 1.0, 1.0);
    gl.enable(gl.DEPTH_TEST);

    program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);

    // 64x64 격자 생성
    generateTerrain(64);

    var vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(points), gl.STATIC_DRAW);

    var vPosition = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPosition, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPosition);

    modelViewMatrixLoc = gl.getUniformLocation(program, "modelViewMatrix");
    projectionMatrixLoc = gl.getUniformLocation(program, "projectionMatrix");
    render();
}

function render() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    modelViewMatrix = lookAt(eye, at, up);
    projectionMatrix = ortho(left, right, bottom, ytop, near, far);

    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));
    gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix));

    gl.drawArrays(gl.TRIANGLES, 0, points.length);
}