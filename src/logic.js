(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SnakeRules=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const SIZE=20,DIR={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
function foodFor(snake,random=Math.random){const occupied=new Set(snake.map(p=>p.y*SIZE+p.x)),free=[];for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(!occupied.has(y*SIZE+x))free.push({x,y});return free.length?free[Math.min(free.length-1,Math.floor(random()*free.length))]:null;}
function create(random=Math.random){const snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10},{x:6,y:10}];return{snake,food:{x:13,y:10},direction:'right',queue:[],score:0,eaten:0,status:'ready'};}
function turn(s,direction){if(!DIR[direction]||s.queue.length>=2)return false;const current=DIR[s.queue.length?s.queue[s.queue.length-1]:s.direction],next=DIR[direction];if(current.x+next.x===0&&current.y+next.y===0||current.x===next.x&&current.y===next.y)return false;s.queue.push(direction);return true;}
function step(s,random=Math.random){if(s.status!=='running')return{type:'idle'};if(s.queue.length)s.direction=s.queue.shift();const d=DIR[s.direction],head={x:s.snake[0].x+d.x,y:s.snake[0].y+d.y},eats=!!s.food&&head.x===s.food.x&&head.y===s.food.y;const body=eats?s.snake:s.snake.slice(0,-1);if(head.x<0||head.y<0||head.x>=SIZE||head.y>=SIZE||body.some(p=>p.x===head.x&&p.y===head.y)){s.status='over';return{type:'collision'};}s.snake.unshift(head);if(eats){s.score+=10;s.eaten++;s.food=foodFor(s.snake,random);if(!s.food){s.status='won';return{type:'won'};}return{type:'eat'};}s.snake.pop();return{type:'move'};}
return{SIZE,DIR,foodFor,create,turn,step};
});
