import { useState } from 'react';
import { useEffect } from 'react';
import { useRef } from 'react';
import './App.css'

const height= 120;
const width= 160;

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

function calculateFirePropagation(fire, maxIntensity) {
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

export default function Grid(){
    let canvasRef = useRef(null);
    const [intensity, setIntensity] = useState(36);
    const [fire, setFire] = useState(createFire);
    const [fps, setFPS] = useState(10);
    useEffect(() => {
        const cv = canvasRef.current;
        const ctx = cv.getContext('2d');
        renderFireOnCanvas(ctx, fire);
    }, [fire])

    useEffect(() => {
        const interval = setInterval(() => {
            setFire(prevFire => calculateFirePropagation(prevFire, intensity))
        }, 1000/fps);
        return () => clearInterval(interval);
    }, [intensity, fps])

    function incIntensity(){
        let temp = Math.min(36, intensity+5);
        setIntensity(temp);
    }
    function decIntensity(){
        let temp = Math.max(0, intensity-5);
        setIntensity(temp);
    }
    function incFPS(){
        setFPS(prev => prev+10);
    }
    function decFPS(){
        setFPS(prev => prev-10);
    }
    return (
        <>
            <canvas 
                ref={canvasRef}
                width={640}
                height={480}
            />
            <div className='button-box'>
                <button className='control-button' onClick={decFPS}>Decrease FPS</button>
                <button className='control-button' onClick={decIntensity}>Decrease</button>
                <button className='control-button' onClick={incIntensity}>Increase</button>
                <button className='control-button' onClick={incFPS}>Increase FPS</button>
            </div>
        </>
    )
}
