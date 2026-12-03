(function(){'use strict';
const $=id=>document.getElementById(id),R=SnakeRules,C=24;
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f;}catch{return f;}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
const color=(r,g,b,a=255)=>cc.color(r,g,b,a),p=(x,y)=>cc.p(x,y);
let model=R.create(),previous=model.snake.map(v=>({...v})),scene,clock=0,speed='normal',best=Number(load('mint-snake-best',0))||0,sound=load('mint-snake-sound',false),audio;
const intervals={slow:.21,normal:.155,fast:.105};
function tone(freq=520){if(!sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*1.4,t+.1);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(audio.destination);o.start();o.stop(t+.2);}catch{}}
function sync(){
 $('mobile-speed').textContent=({slow:'慢慢来',normal:'刚刚好',fast:'挑战一下'})[speed];$('mobile-speed').disabled=['running','paused'].includes(model.status);$('score').textContent=model.score;$('secondary').textContent=model.snake.length;$('best').textContent=best;
 $('pause').disabled=!['running','paused'].includes(model.status);$('pause').textContent=model.status==='paused'?'▷':'Ⅱ';$('pause').setAttribute('aria-label',model.status==='paused'?'继续游戏':'暂停游戏');$('restart').disabled=false;
 document.querySelectorAll('[data-speed]').forEach(b=>{b.disabled=model.status==='running'||model.status==='paused';b.classList.toggle('active',b.dataset.speed===speed);b.setAttribute('aria-pressed',String(b.dataset.speed===speed));});
 $('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'关闭音效':'开启音效');$('sound-label').textContent=sound?'音效开启':'音效关闭';
 $('status-text').textContent=model.status==='running'?'慢慢转弯，下一颗苹果在等你':model.status==='paused'?'小歇一会，快乐不会溜走':model.status==='over'?'没关系，再吃一口快乐吧':'准备好和蛇蛇散个步了吗';
}
function overlay(mode){$('overlay').hidden=false;const paused=mode==='paused',over=mode==='over',won=mode==='won';$('overlay-icon').textContent=paused?'Ⅱ':over?'☁':won?'✿':'〰';$('overlay-eyebrow').textContent=paused?'TAKE YOUR TIME':over?'ANOTHER LITTLE TRY':won?'GARDEN COMPLETE':'A LITTLE GREEN BREAK';$('overlay-title').textContent=paused?'休息一下也很好':over?'转角再遇小快乐':won?'整个花园都是你的':'吃点小快乐';$('overlay-copy').innerHTML=paused?'你的蛇蛇正在乖乖等你<br>准备好后，我们接着出发':over||won?'这次收集了 <b>'+model.score+' 分</b><br>蛇蛇已经长到 '+model.snake.length+' 格啦':'吃掉苹果，慢慢变长<br>小心边界，也要小心自己哦';$('start').innerHTML=(paused?'继续游玩':over||won?'再来一局':'开始游玩')+' <span>→</span>';$('overlay-foot').textContent=paused?'空格键也可以继续':'方向键 / WASD / 滑动';$('start').focus({preventScroll:true});}
function begin(){$('announcement').textContent='';model=R.create();model.status='running';previous=model.snake.map(v=>({...v}));clock=0;$('overlay').hidden=true;scene.fx.removeAllChildren();sync();$('gameCanvas').focus({preventScroll:true});}
function pause(){if(model.status==='running'){model.status='paused';overlay('paused');}else if(model.status==='paused'){model.status='running';$('overlay').hidden=true;$('gameCanvas').focus({preventScroll:true});}sync();}
function input(direction){if(model.status==='ready'){begin();}if(model.status==='running')R.turn(model,direction);}
function end(){if(model.score>best){best=model.score;save('mint-snake-best',best);}tone(190);sync();$('announcement').textContent='本局结束，得分 '+model.score;overlay(model.status);}
function cell(q){return p(q.x*C+C/2,480-q.y*C-C/2);}
window.GameScene=cc.Scene.extend({
 onEnter:function(){this._super();scene=this;this.boardRoot=new cc.Node();this.boardRoot.setPosition(24,243);this.boardRoot.setScale(.9);this.addChild(this.boardRoot,2);this.boardRoot.addChild(new cc.LayerColor(color(208,224,156),480,480));this.grid=new cc.DrawNode();this.boardRoot.addChild(this.grid);for(let y=12;y<480;y+=24)for(let x=12;x<480;x+=24)this.grid.drawDot(p(x,y),1,color(101,141,63,130));this.art=new cc.DrawNode();this.boardRoot.addChild(this.art);this.fx=new cc.Node();this.boardRoot.addChild(this.fx,3);this.scheduleUpdate();bind();$('start').disabled=false;sync();this.ui=GameUI.create(this,'snake');
 let origin=null;cc.eventManager.addListener({event:cc.EventListener.TOUCH_ONE_BY_ONE,swallowTouches:true,onTouchBegan:t=>{origin=t.getLocation();return model.status==='running';},onTouchMoved:t=>{const q=t.getLocation();if(origin&&Math.hypot(q.x-origin.x,q.y-origin.y)>18){const dx=q.x-origin.x,dy=q.y-origin.y;input(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'up':'down');origin=q;}},onTouchEnded:()=>{origin=null;}},this);
 },
 update:function(dt){if(model.status==='running'){clock+=Math.min(dt,.1);const interval=intervals[speed];if(clock>=interval){clock-=interval;previous=model.snake.map(v=>({...v}));const result=R.step(model);if(result.type==='eat'||result.type==='won'){tone();if(model.score>best){best=model.score;save('mint-snake-best',best);}this.burst(cell(model.snake[0]));sync();$('announcement').textContent='吃到苹果，当前 '+model.score+' 分';}if(result.type==='collision'||result.type==='won'){end();}}}this.paint(model.status==='running'?Math.min(1,clock/intervals[speed]):1);},
 paint:function(t){const d=this.art;d.clear();if(model.food){const f=cell(model.food);d.drawDot(p(f.x,f.y-4),12,color(120,143,97,18));d.drawDot(p(f.x-3,f.y),8,color(230,87,67));d.drawDot(p(f.x+3,f.y),8,color(248,117,71));d.drawDot(p(f.x,f.y-4),8,color(230,87,67));d.drawSegment(p(f.x,f.y+7),p(f.x+1,f.y+12),1.3,color(116,137,86));d.drawPoly([p(f.x+1,f.y+10),p(f.x+7,f.y+14),p(f.x+8,f.y+9),p(f.x+3,f.y+7)],color(133,162,106),0,color(133,162,106));d.drawDot(p(f.x-4,f.y+3),2.2,color(248,190,165));}
 const positions=model.snake.map((q,i)=>{const a=previous[Math.min(i,previous.length-1)]||q;return cell({x:a.x+(q.x-a.x)*t,y:a.y+(q.y-a.y)*t});});
 for(let i=positions.length-1;i>0;i--){const a=positions[i],b=positions[i-1],shade=i/positions.length;const fill=color(113+shade*34,161+shade*25,128+shade*17);d.drawSegment(p(a.x,a.y-2),p(b.x,b.y-2),10,color(118,142,100,30));d.drawSegment(a,b,10,fill);d.drawDot(a,10,fill);if(i%3===0)d.drawDot(p(a.x-2,a.y+3),2.3,color(216,230,183,130));}
 const h=positions[0],v=R.DIR[model.direction],dx=v.x,dy=-v.y;d.drawDot(h,12,color(45,128,64));const side={x:-dy,y:dx};for(const sign of [-1,1]){const e=p(h.x+dx*4+side.x*sign*5,h.y+dy*4+side.y*sign*5);d.drawDot(e,3.3,color(251,249,220));d.drawDot(p(e.x+dx*.9,e.y+dy*.9),1.6,color(50,79,62));}if(model.status==='over'){d.drawSegment(p(h.x+dx*12,h.y+dy*12),p(h.x+dx*17,h.y+dy*17),1.1,color(213,137,123));}
 },
 burst:function(q){for(let i=0;i<9;i++){const dot=new cc.DrawNode();dot.drawDot(p(0,0),2+Math.random()*2,color(198,160,109));dot.setPosition(q);this.fx.addChild(dot);const a=i*Math.PI*2/9;dot.runAction(cc.sequence(cc.spawn(cc.moveBy(.4,p(Math.cos(a)*35,Math.sin(a)*35)),cc.fadeOut(.4)),cc.removeSelf()));}}
});
function bind(){
 $('mobile-speed').onclick=()=>{const modes=['slow','normal','fast'];speed=modes[(modes.indexOf(speed)+1)%3];sync();};
 $('start').onclick=()=>{if(model.status==='paused')pause();else begin();};$('pause').onclick=pause;$('restart').onclick=begin;
 document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();input(b.dataset.dir);}));
 document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=b.dataset.speed;sync();});
 $('sound').onclick=()=>{sound=!sound;save('mint-snake-sound',sound);if(sound)tone();sync();};
 document.addEventListener('keydown',e=>{const dirs={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};if(dirs[e.key]){e.preventDefault();input(dirs[e.key]);}else if(e.code==='Space'||e.key===' '||e.key==='Spacebar'||e.key==='p'||e.key==='P'||e.key==='Escape'){e.preventDefault();if(e.repeat)return;if(model.status==='ready')begin();else if(model.status==='running'||model.status==='paused')pause();}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&['ready','over','won'].includes(model.status))begin();},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&model.status==='running')pause();});
}
})();
