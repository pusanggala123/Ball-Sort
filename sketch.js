// Game variables
let tubes = [];
let tubeWidth = 80;
let tubeHeight = 250;
let tubeCapacity = 4;
let ballRadius = 30;
let selectedTube = null;

let allColors = ["blue", "yellow", "red", "violet"];
let currentColors = [];
let totalTubes = 4; // initial tubes with balls
let emptyTubes = 2; // extra empty tubes

let moveCount = 0;
let undoStack = [];

// Animation
let movingBall = null;
let movingFrom = null;
let movingTo = null;
let animationProgress = 0;

// Levels
let level = 1;

function setup() {
    createCanvas(900, 400);
    startLevel();
    
    document.getElementById("undoButton").onclick = undoMove;
    document.getElementById("addTubeButton").onclick = addTube;
}

function startLevel() {
    tubes = [];
    moveCount = 0;
    undoStack = [];
    selectedTube = null;
    movingBall = null;
    movingFrom = null;
    movingTo = null;
    animationProgress = 0;

    // Decide colors for this level (increase with level)
    let numColors = min(level + 2, allColors.length); // max 4 colors
    currentColors = allColors.slice(0, numColors);

    // Initialize tubes
    let numTubes = currentColors.length + emptyTubes;
    let spacing = width / (numTubes + 1);
    for (let i = 0; i < numTubes; i++) {
        tubes.push({x: spacing * (i + 1), balls: []});
    }

    // Fill tubes with balls
    let ballStack = [];
    for (let c of currentColors) {
        for (let i = 0; i < tubeCapacity; i++) {
            ballStack.push(c);
        }
    }
    shuffle(ballStack, true);

    let index = 0;
    for (let i = 0; i < currentColors.length; i++) {
        while (tubes[i].balls.length < tubeCapacity && index < ballStack.length) {
            tubes[i].balls.push(ballStack[index]);
            index++;
        }
    }
}

function draw() {
    background(30);

    // Draw tubes and balls
    for (let t of tubes) {
        fill(200);
        rectMode(CENTER);
        rect(t.x, height/2, tubeWidth, tubeHeight);

        for (let i = 0; i < t.balls.length; i++) {
            if (movingBall && t === movingTo && i === t.balls.length) continue;
            fill(t.balls[i]);
            ellipse(t.x, height/2 + tubeHeight/2 - ballRadius - i*ballRadius*2, ballRadius*2, ballRadius*2);
        }

        if (selectedTube === t) {
            noFill();
            stroke(255, 255, 0);
            strokeWeight(3);
            rect(t.x, height/2, tubeWidth + 10, tubeHeight + 10);
        }
    }

    // Animate moving ball
    if (movingBall) {
        animationProgress += 0.05;
        let sx = movingFrom.x;
        let sy = height/2 + tubeHeight/2 - ballRadius - movingFrom.balls.length*ballRadius*2;
        let dx = movingTo.x;
        let dy = height/2 + tubeHeight/2 - ballRadius - movingTo.balls.length*ballRadius*2;
        let x = lerp(sx, dx, animationProgress);
        let y = lerp(sy, dy, animationProgress);
        fill(movingBall);
        ellipse(x, y, ballRadius*2, ballRadius*2);

        if (animationProgress >= 1) {
            movingTo.balls.push(movingBall);
            movingBall = null;
            animationProgress = 0;
        }
    }

    // Display move count and level
    fill(255);
    textSize(20);
    textAlign(LEFT, TOP);
    text("Level: " + level, 10, 10);
    text("Moves: " + moveCount, 10, 35);

    // Check win
    if (checkWin()) {
        fill(255);
        textSize(32);
        textAlign(CENTER, CENTER);
        text("You Win! 🎉", width/2, 50);
        noLoop();
        // Proceed to next level after short delay
        setTimeout(() => {
            level++;
            startLevel();
            loop();
        }, 1500);
    }
}

function mousePressed() {
    if (movingBall) return;

    for (let t of tubes) {
        if (mouseX > t.x - tubeWidth/2 && mouseX < t.x + tubeWidth/2 &&
            mouseY > height/2 - tubeHeight/2 && mouseY < height/2 + tubeHeight/2) {

            if (!selectedTube) {
                if (t.balls.length > 0) selectedTube = t;
            } else {
                if (moveBall(selectedTube, t)) {
                    selectedTube = null;
                } else {
                    selectedTube = null;
                }
            }
        }
    }
}

function moveBall(fromTube, toTube) {
    if (fromTube === toTube) return false;
    if (fromTube.balls.length === 0) return false;
    if (toTube.balls.length >= tubeCapacity) return false;

    let moving = fromTube.balls[fromTube.balls.length - 1];

    if (toTube.balls.length === 0 || toTube.balls[toTube.balls.length - 1] === moving) {
        undoStack.push({from: fromTube, to: toTube});
        fromTube.balls.pop();
        movingBall = moving;
        movingFrom = fromTube;
        movingTo = toTube;
        animationProgress = 0;
        moveCount++;
        return true;
    }
    return false;
}

function undoMove() {
    if (undoStack.length === 0 || movingBall) return;

    let last = undoStack.pop();
    if (last.to.balls.length > 0) {
        let ball = last.to.balls.pop();
        last.from.balls.push(ball);
        moveCount--;
    }
}

function addTube() { 
    tubes.push({x: 0, balls: []}); // temporary x, will recalc
    let spacing = width / (tubes.length + 1);
    for (let i = 0; i < tubes.length; i++) {
        tubes[i].x = spacing * (i + 1);
    }
}

function checkWin() {
    for (let t of tubes) {
        if (t.balls.length === 0) continue;
        if (t.balls.length !== tubeCapacity) return false;
        let firstColor = t.balls[0];
        for (let b of t.balls) if (b !== firstColor) return false;
    }
    return true;
}
