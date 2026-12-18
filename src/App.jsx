import { useState } from 'react';
import { useEffect } from 'react';
import { useRef } from 'react';
import './App.css'

const height= 120;
const width= 160;
const woodwidth = 120;
const woodheight = 32;

// normal fire
// const fireColors = [
//     [0, 0, 0],
//     [31, 7, 7],
//     [47, 15, 7],
//     [71, 15, 7],
//     [87, 23, 7],
//     [103, 31, 7],
//     [119, 31, 7],
//     [143, 39, 7],
//     [159, 47, 7],
//     [175, 63, 7],
//     [191, 71, 7],
//     [199, 71, 7],
//     [223, 79, 7],
//     [223, 87, 7],
//     [223, 87, 7],
//     [215, 95, 7],
//     [215, 95, 7],
//     [215, 103, 15],
//     [207, 111, 15],
//     [207, 119, 15],
//     [207, 127, 15],
//     [207, 135, 23],
//     [199, 135, 23],
//     [199, 143, 23],
//     [199, 151, 31],
//     [191, 159, 31],
//     [191, 159, 31],
//     [191, 167, 39],
//     [191, 167, 39],
//     [191, 175, 47],
//     [183, 175, 47],
//     [183, 183, 47],
//     [207, 207, 111],
//     [223, 223, 159],
//     [239, 239, 199],
//     [255, 255, 255],
//     [255, 255, 255] 
// ];


//purple fire
const fireColors = [
    [0, 0, 0],
    [12, 0, 20],
    [20, 0, 35],
    [28, 0, 50],
    [36, 0, 65],
    [45, 0, 80],
    [54, 0, 95],
    [64, 0, 110],
    [74, 0, 125],
    [85, 0, 140],
    [96, 0, 155],
    [108, 0, 170],
    [120, 0, 185],
    [132, 0, 195],
    [144, 0, 205],
    [156, 0, 215],
    [168, 0, 225],
    [180, 0, 230],
    [192, 0, 235],
    [204, 0, 240],
    [216, 0, 245],
    [225, 20, 250],
    [230, 40, 250],
    [235, 60, 250],
    [240, 80, 250],
    [242, 100, 250],
    [244, 120, 250],
    [246, 140, 250],
    [248, 160, 252],
    [249, 180, 253],
    [250, 195, 253],
    [251, 210, 254],
    [252, 220, 255],
    [253, 230, 255],
    [254, 240, 255],
    [255, 250, 255],
    [255, 255, 255]
];









function createFire(){
    const fire = Array.from(
        {length: height},
        () => new Array(width).fill(0)
    );
    for(let x=0;x<width;x++){
        fire[height-1][x] = 36;
    }
    return fire;
}


function spawnFire(fire, source,intensity){
    if(!source.active)return;
    const centerX = Math.floor(source.x / 4);
    const centerY = Math.floor(source.y / 4);
    const radius = Math.floor(source.radius / 4);

    for(let y=-radius ;y<=radius;y++){
        for(let x=-radius ;x<=radius;x++ ){
            const dist = Math.sqrt(x*x + y*y);
            if(dist > radius)continue;
            const gridx = centerX + x;
            const gridy = centerY + y;
            if(gridx >= 0 && gridx < width && gridy < height && gridy>=0){
                fire[gridy][gridx] = intensity;
            }
        }
    }
}

function calculateFirePropagation(fire, maxIntensity, source) {
    const newFire = fire.map(row => [...row]);
    for (let x = 0; x < width; x++) {
        newFire[height - 1][x] = maxIntensity;
    }
    for (let y = 0; y < height - 1; y++) {
        for (let x = 0; x < width; x++) {
            const below = fire[y + 1][x];
            const decay = Math.floor(Math.random() * 3);
            let direction = Math.floor(Math.random() * 3);
            direction = x + direction - 1;
            if (direction >= width || direction < 0) {
                direction = x;
            }
            newFire[y][direction] = Math.max(
                below - decay,
                0
            );
        }
    }
    spawnFire(newFire,source,maxIntensity)
    return newFire;
}


function renderFireOnCanvas(ctx, fire){
    for(let y=0;y<height;y++){
        for(let x=0;x<width;x++){
            const intensity = fire[y][x];
            const [a,b,c] = fireColors[intensity];
            ctx.fillStyle = `rgb(${a}, ${b}, ${c})`
            ctx.fillRect(x*4, y*4, 4, 4);
        }
    }
}

function injectHeat(prevFire, source, intensity){
    const newFire = prevFire.map((row) => [...row]);
    spawnFire(newFire, source, intensity);
    return newFire;
}












export default function Interaction() {
    let canvasRef = useRef(null);
    const [intensity, setIntensity] = useState(36);
    const [fire, setFire] = useState(createFire);
    const [fps, setFPS] = useState(30);


    useEffect(() => {
        const cv = canvasRef.current;
        const ctx = cv.getContext('2d');
        renderFireOnCanvas(ctx, fire);
    }, [fire])


    useEffect(() => {
        const interval = setInterval(() => {
            setFire(prevFire => calculateFirePropagation(prevFire, intensity,fireSource.current))
        }, 1000/fps);
        return () => clearInterval(interval);
    }, [intensity, fps])

    const [wood, setWood] = useState({
        x: 260,
        y: 280,
        burning: false,
        burnProgress: 0
    });

    const fireSource = useRef({
        x: 0,
        y: 0,
        active: false,
        radius: 20
    })

    function getMousePos(e){
        const rect = canvasRef.current.getBoundingClientRect();
        const scalex = canvasRef.current.width / rect.width;
        const scaley = canvasRef.current.height / rect.height;

        return { 
            x: (e.clientX - rect.left) * scalex,
            y: (e.clientY - rect.top) * scaley
        }
    }

    function redraw(){ 
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0,0,640,480);
        renderFireOnCanvas(ctx, fire);
    }

    function handleMouseMove(e) {
        if (!fireSource.current.active) return;
        const currentPos = getMousePos(e);
        fireSource.current.x = currentPos.x;
        fireSource.current.y = currentPos.y;
        setFire(prevFire =>(injectHeat(prevFire, fireSource.current, intensity)));
        redraw();
    }

    function handleMouseDown(e){
        const pos = getMousePos(e);
        fireSource.current.x = pos.x;
        fireSource.current.y = pos.y;
        fireSource.current.active = true;
        setFire(prevFire =>(injectHeat(prevFire, fireSource.current, intensity)));
        redraw();
    }


    function handleMouseUp(){
        fireSource.current.active = false;
    }

    return(
        <>
            <canvas
                ref={canvasRef}
                width={640}
                height={480}
                onPointerDown={handleMouseDown}
                onPointerMove={handleMouseMove}
                onPointerUp={handleMouseUp}
                onContextMenu={(e) => e.preventDefault()}
            >
            </canvas>
        </>
    )
}
