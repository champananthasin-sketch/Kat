/* ใส่ใน main.js เท่านั้น */
// --- Elements ---
const sceneGift = document.getElementById('scene-gift');
const sceneGame = document.getElementById('scene-game');
const sceneQuiz = document.getElementById('scene-quiz');
const sceneLoveCheck = document.getElementById('scene-love-check');
const sceneSuccess = document.getElementById('scene-success');
const sceneFinal = document.getElementById('scene-final');
const giftBoxAnim = document.getElementById('giftBoxAnim');
const music = document.getElementById('music');
const puzzleBoard = document.getElementById('puzzle-board');
const floatingContainer = document.getElementById('floating-container');
const modal = document.getElementById('letter-modal');
const cyclingPhoto = document.getElementById('cycling-photo');

// Overlay Elements
const countdownOverlay = document.getElementById('countdown-overlay');
const rocket = document.getElementById('rocket');
const flashScreen = document.getElementById('flash-screen');
const midnightText = document.getElementById('midnight-text');

// --- Config ---
const photoList = ['photo1.jpg', 'photo2.jpg', 'photo3.jpg', 'photo4.jpg', 'photo5.jpg', 'photo6.jpg', 'photo7.jpg', 'photo8.jpg', 'photo9.jpg', 'photo10.jpg'];
const finalPhotos = ['final1.jpg', 'final2.jpg', 'final3.jpg', 'final4.jpg', 'final5.jpg'];
let currentFinalPhotoIndex = 0;
const puzzleImage = 'puzzle.jpg';
let fireworksActive = false;

// ---------------------------------------------
// STEP 1: เปิดของขวัญ + ซูม (สีชมพูตลอด)
// ---------------------------------------------
if (giftBoxAnim) {
    giftBoxAnim.addEventListener('click', () => {
        if(music) { music.volume = 0.5; music.play().catch(e => console.log(e)); }
        
        // 1. หมูขยับ
        giftBoxAnim.classList.add('step1');

        // 2. เปิดฝา
        setTimeout(() => { giftBoxAnim.classList.add('step2'); }, 1000);

        // 3. หมาเด้ง
        setTimeout(() => { giftBoxAnim.classList.add('step3'); }, 1800);

        // 4. ซูมเจาะเข้ากล่อง
        setTimeout(() => {
            giftBoxAnim.classList.add('zooming');
        }, 2500);

        // 5. เริ่มยิงพลุ Countdown
        setTimeout(() => {
            // ซ่อนฉากของขวัญ
            sceneGift.style.display = 'none';

            // โชว์ Overlay
            countdownOverlay.style.display = 'block';
            
            // ยิงจรวดขึ้นไป
            rocket.classList.add('launch');

            // จังหวะระเบิด & Flash & 00:00
            setTimeout(() => {
                flashScreen.classList.add('flash'); // จอขาว
                midnightText.classList.add('show'); // 00:00 ขึ้น
                
                // เริ่มพลุฉลองชุดใหญ่
                fireworksActive = true;
                loop();
                startContinuousFloating();
            }, 1400); 

            // 6. จบซีน ย้ายไปหน้าเกม (เพิ่มเวลาเป็น 13 วินาที)
            setTimeout(() => {
                countdownOverlay.style.transition = "opacity 1s ease";
                countdownOverlay.style.opacity = "0";

                setTimeout(() => {
                    countdownOverlay.style.display = 'none';
                    enterGameMode(); // เข้าเกม
                }, 1000);
            }, 13000); // *** เวลาพลุนาน 13 วินาที ***
        }, 3500);
    });
}

// ---------------------------------------------
// Functions
// ---------------------------------------------
function startContinuousFloating() {
    setInterval(() => { createFloatingItem(null, 'heart'); }, 400);
    setInterval(() => {
        const randomPhoto = photoList[Math.floor(Math.random() * photoList.length)];
        createFloatingItem(randomPhoto, 'img');
    }, 1200);
}
function createFloatingItem(src, type) {
    const el = document.createElement(type === 'img' ? 'img' : 'div');
    el.classList.add('floating-item');
    if (type === 'img') {
        el.src = src; el.style.width = '120px'; el.style.border = '4px solid white'; el.style.borderRadius = '15px'; el.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';
    } else {
        el.innerHTML = Math.random() > 0.6 ? '❤️' : (Math.random() > 0.5 ? '🐷' : '💖'); el.style.fontSize = Math.random() * 25 + 20 + 'px';
    }
    el.style.left = Math.random() * 90 + 'vw'; el.style.animationDuration = (Math.random() * 5 + 5) + 's';
    floatingContainer.appendChild(el);
    setTimeout(() => { el.remove(); }, 10000);
}

// ---------------------------------------------
// STEP 2: จิ๊กซอว์
// ---------------------------------------------
function enterGameMode() { sceneGame.classList.add('active'); initPuzzle(); }
let tiles = [];
function initPuzzle() {
    let indices = [...Array(9).keys()];
    do { indices.sort(() => Math.random() - 0.5); } while (isSolved(indices));
    puzzleBoard.innerHTML = ''; tiles = [];
    indices.forEach((index, i) => {
        const tile = document.createElement('div'); tile.classList.add('tile');
        tile.style.backgroundImage = `url('${puzzleImage}')`;
        let bgX = (index % 3) * -100; let bgY = Math.floor(index / 3) * -100;
        tile.style.backgroundPosition = `${bgX}px ${bgY}px`;
        tile.dataset.correctIndex = index; tile.dataset.currentIndex = i; 
        tile.addEventListener('click', () => onTileClick(tile));
        puzzleBoard.appendChild(tile); tiles.push(tile);
    });
}
let firstTile = null;
function onTileClick(clickedTile) {
    if (!firstTile) { firstTile = clickedTile; clickedTile.classList.add('selected'); }
    else { swapTiles(firstTile, clickedTile); firstTile.classList.remove('selected'); firstTile = null; if (checkWin()) setTimeout(onPuzzleWin, 500); }
}
function swapTiles(t1, t2) { const temp = document.createTextNode(''); t2.parentNode.insertBefore(temp, t2); t1.parentNode.insertBefore(t2, t1); temp.parentNode.insertBefore(t1, temp); temp.parentNode.removeChild(temp); }
function checkWin() { const current = document.querySelectorAll('.tile'); for (let i = 0; i < current.length; i++) { if (parseInt(current[i].dataset.correctIndex) !== i) return false; } return true; }
function isSolved(arr) { for(let i=0; i<arr.length; i++) if(arr[i]!==i) return false; return true; }
function onPuzzleWin() { sceneGame.classList.remove('active'); sceneGame.style.display = 'none'; enterQuizMode(); }

// ---------------------------------------------
// STEP 3: Quiz & Love Check
// ---------------------------------------------
function enterQuizMode() {
    sceneQuiz.classList.add('active');
    document.getElementById('ans-1').onclick = () => checkAnswer(false); 
    document.getElementById('ans-2').onclick = () => checkAnswer(true);
    document.getElementById('ans-3').onclick = () => checkAnswer(false);
}
function checkAnswer(isCorrect) {
    if (isCorrect) { sceneQuiz.classList.remove('active'); sceneQuiz.style.display = 'none'; enterLoveCheckMode(); }
    else { alert("ผิดจ้า! ลองใหม่อีกทีนะไอ่อ้วน 😝"); }
}
function enterLoveCheckMode() {
    sceneLoveCheck.classList.add('active');
    const btnLove = document.getElementById('btn-love');
    const btnNoLove = document.getElementById('btn-no-love');
    let scale = 1;
    btnNoLove.onclick = () => { scale += 0.5; btnLove.style.transform = `scale(${scale})`; if (scale > 10) btnNoLove.style.display = 'none'; };
    btnLove.onclick = () => {
        sceneLoveCheck.classList.remove('active'); sceneLoveCheck.style.display = 'none';
        sceneSuccess.classList.add('active');
        setTimeout(() => { sceneSuccess.classList.remove('active'); sceneSuccess.style.display = 'none'; showFinalScene(); }, 3000);
    };
}

// ---------------------------------------------
// STEP 4: Final
// ---------------------------------------------
function showFinalScene() {
    sceneFinal.classList.add('active');
    if(cyclingPhoto) {
        cyclingPhoto.src = finalPhotos[0];
        cyclingPhoto.addEventListener('click', () => {
            currentFinalPhotoIndex++; 
            if (currentFinalPhotoIndex >= finalPhotos.length) currentFinalPhotoIndex = 0;
            cyclingPhoto.src = finalPhotos[currentFinalPhotoIndex];
        });
    }
    const textElement = document.getElementById('typewriter-text');
    const message = "สุขสันต์วันปีใหม่น้าาา ❤️\nฉันดีใจที่ได้เจอเธอนะอ้วน 🐷\nอยู่กันไปแบบนี้ตลอดน้าาา.ขอให้เธอมีความสุข ยิ้มเยอะๆ กินเยอะๆ\nขอให้สุขภาพร่างกายแข็งแรงงง\n\nฉันรักเธอน้า รักทุกอย่างที่เป็นเธอออ! 🥰";
    let index = 0; textElement.innerHTML = ""; 
    function typeWriter() {
        if (index < message.length) {
            textElement.innerHTML += (message.charAt(index) === '\n') ? '<br>' : message.charAt(index);
            index++; setTimeout(typeWriter, 50); 
        } else { textElement.classList.remove('typing-cursor'); }
    }
    setTimeout(typeWriter, 1000);
}

// Modal & Fireworks
const letterBtn = document.getElementById('letter-btn');
const closeBtn = document.querySelector('.close-modal');
if(letterBtn) letterBtn.onclick = () => modal.style.display = "block";
if(closeBtn) closeBtn.onclick = () => modal.style.display = "none";
window.onclick = (e) => { if (e.target == modal) modal.style.display = "none"; }

const canvas = document.getElementById('canvas'); const ctx = canvas.getContext('2d'); let w, h, particles = [], fireworks = [];
function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();
class Firework { constructor(x,y,tx,ty){this.x=x;this.y=y;this.tx=tx;this.ty=ty;this.dist=Math.hypot(x-tx,y-ty);this.traveled=0;this.angle=Math.atan2(ty-y,tx-x);this.speed=2;this.acc=1.05;} update(i){this.speed*=this.acc;const vx=Math.cos(this.angle)*this.speed,vy=Math.sin(this.angle)*this.speed;this.traveled+=Math.hypot(vx,vy);if(this.traveled>=this.dist){createParticles(this.tx,this.ty);fireworks.splice(i,1);}else{this.x+=vx;this.y+=vy;}} draw(){ctx.beginPath();ctx.arc(this.x,this.y,2,0,Math.PI*2);ctx.fillStyle=`hsl(${Math.random()*360},100%,50%)`;ctx.fill();}}
class Particle { constructor(x,y){this.x=x;this.y=y;this.angle=Math.random()*Math.PI*2;this.speed=Math.random()*5+1;this.alpha=1;this.decay=Math.random()*0.03+0.015;this.hue=Math.floor(Math.random()*360);} update(i){this.speed*=0.95;this.x+=Math.cos(this.angle)*this.speed;this.y+=Math.sin(this.angle)*this.speed+1;this.alpha-=this.decay;if(this.alpha<=0)particles.splice(i,1);} draw(){ctx.save();ctx.globalAlpha=this.alpha;ctx.fillStyle=`hsl(${this.hue},100%,50%)`;ctx.beginPath();ctx.arc(this.x,this.y,3,0,Math.PI*2);ctx.fill();ctx.restore();}}
function createParticles(x,y){for(let i=0;i<30;i++)particles.push(new Particle(x,y));}
function loop(){requestAnimationFrame(loop);if(!fireworksActive)return;ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';if(Math.random()<0.05)fireworks.push(new Firework(w/2,h,Math.random()*w,Math.random()*h/2));fireworks.forEach((f,i)=>{f.draw();f.update(i);});particles.forEach((p,i)=>{p.draw();p.update(i);})}