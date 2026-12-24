/* All the levels. Everything is measured in metres along the path, counted from the start of its part.
   A level has one or more parts; each part has its own place (look) and starts a new checkpoint.
   path: [length, turn in degrees (right is +), climb], or [length, 'jump', climb, height]
   list, knights: [where the ball is when they appear, who, metres ahead, side]. A side of 9 or more is an island: they cross a bridge first
   list, things that wait on the path: [where, 'fence' | 'rock' | 'heart' | 'gift' | 'block', side, kind of arrow]
   Coins are laid out by game.js. bend: show the Bend buttons. mid: a tower in the middle of a spiral */
const LEVELS=[
{name:'First steps',say:'Jump the gaps and shoot the knights.',parts:[
 {look:0,path:[[40,0,0],[26,45,0],[26,-60,0],[12,0,0],[8,'jump',0,2],[14,0,0],[26,50,0]],
  list:[[2,'tip','Pull down anywhere, aim, and let go to shoot'],[8,'man',29,0],[78,'tip','Tap the screen to jump over the gap'],[114,'man',26,0]]},
 {look:5,path:[[9,'jump',0,2],[16,0,0],[30,-60,0],[30,60,1],[26,0,0]],list:[[34,'man',24,-9],[44,'man',27,0],[72,'heart',0],[90,'fence',0]]}]},
{name:'Side to side',say:'Swipe left or right to change lanes.',parts:[
 {look:5,path:[[30,0,0],[28,50,0],[28,-70,1],[24,40,0],[10,0,0]],
  list:[[2,'tip','Swipe left or right to roll around the rocks'],[34,'rock',0],[56,'rock',-1],[56,'rock',0],[70,'man',26,0],[84,'rock',0],[84,'rock',1]]},
 {look:0,path:[[9,'jump',0,2],[14,0,0],[30,-60,0],[30,60,-1],[8,0,0],[8,'jump',0,2],[12,0,0],[24,-40,0],[24,0,0]],
  list:[[36,'rock',1],[37,'rock',0],[44,'man',25,9],[62,'rock',0],[104,'man',26,0],[120,'rock',0],[140,'heart',-1]]}]},
{name:'Hop the fences',say:'Jump over fences, or shoot them.',parts:[
 {look:6,path:[[28,0,0],[30,-60,0],[30,70,1],[16,0,0]],list:[[4,'tip','A fence! Jump over it, or shoot it first'],[32,'fence',0],[56,'fence',0],[58,'man',26,0]]},
 {look:1,path:[[10,'jump',0,2.2],[16,0,0],[32,80,1],[32,-80,0],[10,0,0],[9,'jump',0,2],[14,0,0],[26,40,0],[24,0,0]],
  list:[[36,'fence',0],[56,'man',25,-9],[62,'rock',-1],[84,'heart',1],[112,'tip','You can land on a knight too'],[112,'man',26,0],[118,'run',28,0],[126,'fence',0]]}]},
{name:'Round the towers',say:'Curve your arrows with Bend.',bend:true,parts:[
 {look:0,path:[[30,0,0],[30,-75,0],[26,60,0],[14,0,0],[9,'jump',0,2],[14,0,0],[28,-70,0],[12,0,0]],
  list:[[6,'tip','Someone is behind the tower. Tap Bend left, then shoot'],[44,'block',-3.7],[10,'hide',46,0],[24,'fence',0],[62,'man',26,0],[72,'fence',0],[112,'man',26,-9],[126,'rock',0]]},
 {look:1,path:[[10,'jump',0,2.2],[16,0,0],[30,80,1],[30,-80,0],[28,0,0]],
  list:[[18,'gift',-2.7,'fire'],[41,'block',3.7],[20,'hide',34,0],[38,'rock',0],[56,'run',26,0],[64,'man',26,0],[82,'fence',0],[96,'rock',-1]]}]},
{name:'Shield knights',say:'Two hits, or one curved shot.',bend:true,parts:[
 {look:2,path:[[28,0,0],[28,60,-1],[28,-80,-1],[16,0,0],[10,'jump',-1,2.4],[14,0,0],[28,60,0],[10,0,0]],
  list:[[3,'tip','Break the shield, then hit again. Or bend around it'],[6,'shield',29,0],[42,'rock',0],[58,'fence',0],[58,'man',25,0],[84,'rock',0],[84,'rock',-1],[112,'shield',26,0]]},
 {look:5,path:[[10,'jump',0,2.2],[16,0,0],[30,-70,1],[30,70,1],[30,0,0]],
  list:[[20,'gift',2.7,'ice'],[28,'man',24,9],[52,'shield',25,0],[64,'fence',0],[88,'rock',1],[88,'rock',0],[102,'fence',0]]}]},
{name:'The captain',say:'Your first big knight waits at the castle.',bend:true,castle:true,parts:[
 {look:6,path:[[28,0,0],[30,70,0],[30,-70,1],[16,0,0]],list:[[8,'man',28,0],[40,'man',24,-9],[44,'shield',25,0],[86,'rock',-1],[87,'rock',0],[50,'fence',0]]},
 {look:4,stop:108,path:[[14,'jump',1,3.6],[18,0,0],[30,-60,0],[30,60,0],[44,0,0]],
  list:[[24,'gift',-2.7,'triple'],[30,'run',25,0],[39,'run',27,.8],[56,'fence',0],[58,'man',24,9],[62,'man',26,0],[84,'heart',1],[90,'tip','The captain! Break the shield or bend around it'],[90,'boss',30,0]]}]},
{name:'Rolling stones',say:'Dodge them, jump them or shoot them.',parts:[
 {look:1,path:[[30,0,0],[30,-70,1],[30,80,1],[16,0,0]],list:[[4,'tip','Stones roll at you. Dodge, jump or shoot them'],[8,'ball',42,0],[38,'ball',42,-1],[34,'man',25,9],[56,'ball',40,-1],[60,'man',26,0],[74,'rock',0],[88,'rock',1]]},
 {look:6,path:[[10,'jump',0,2.2],[16,0,0],[32,-80,0],[32,80,0],[12,0,0],[9,'jump',0,2],[14,0,0],[28,-50,0],[26,0,0]],
  list:[[22,'run',27,0],[28,'fence',0],[34,'ball',40,1],[46,'man',24,-9],[48,'man',26,9],[62,'ball',36,-1],[64,'man',25,0],[86,'fence',0],[112,'ball',38,0],[114,'run',30,0],[116,'run',33,-.8],[122,'heart',-1],[150,'fence',0]]},
 {look:5,path:[[10,'jump',0,2.2],[16,0,0],[30,70,1],[30,-70,0],[26,0,0]],
  list:[[20,'heart',0],[26,'ball',40,0],[44,'man',25,9],[58,'rock',0],[58,'rock',-1],[64,'ball',34,1],[70,'run',26,0],[94,'fence',0]]}]},
{name:'Archer islands',say:'Hit them before they shoot.',bend:true,parts:[
 {look:5,path:[[30,0,0],[30,65,0],[30,-65,1],[16,0,0]],list:[[19,'tip','An archer! Shoot first, or change lanes to dodge the arrow'],[20,'bow',28,-10],[36,'rock',0],[36,'rock',1],[42,'man',25,0],[54,'bow',26,10],[52,'fence',0],[88,'rock',0]]},
 {look:2,path:[[10,'jump',0,2.2],[16,0,0],[30,70,-1],[30,-80,-1],[16,0,0],[9,'jump',0,2],[14,0,0],[28,60,0],[24,0,0]],
  list:[[26,'shield',25,0],[60,'heart',1],[52,'bow',26,10],[72,'fence',0],[88,'rock',0],[112,'man',24,9],[114,'bow',30,-10],[118,'gift',2.7,'triple'],[124,'man',28,0]]},
 {look:0,path:[[10,'jump',0,2.2],[16,0,0],[30,-70,0],[30,60,1],[30,0,0]],
  list:[[20,'heart',1],[24,'man',25,0],[36,'bow',28,10],[46,'fence',0],[60,'shield',25,0],[70,'bow',28,-10],[78,'rock',0],[78,'rock',1],[78,'run',24,0]]}]},
{name:'Moonlit spiral',say:'The path climbs in a circle. Shoot across it.',bend:true,mid:[0,26,16],parts:[
 {look:3,path:[[26,0,0],[84,300,10],[18,0,0]],
  list:[[8,'run',26,0],[28,'man',25,9.5],[30,'bow',32,-10],[58,'fence',0],[60,'man',25,0],[70,'run',25,-9],[74,'ball',38,0],[90,'rock',0],[108,'heart',-1]]},
 {look:1,path:[[12,'jump',0,3],[16,0,0],[30,-70,0],[30,70,0],[30,0,0]],
  list:[[20,'gift',-2.7,'fire'],[28,'man',26,.8],[29,'man',27,-.8],[30,'bomb',29,0],[54,'shield',25,0],[60,'bow',30,-10],[64,'run',28,.8],[96,'fence',0]]},
 {look:2,path:[[12,'jump',0,3],[16,0,0],[30,60,0],[30,-70,1],[26,0,0]],
  list:[[20,'heart',-1],[24,'run',26,0],[40,'bomb',28,.8],[44,'fence',0],[56,'bow',28,10],[62,'man',25,9],[64,'ball',36,-1],[72,'rock',0]]}]},
{name:'Frozen leaps',say:'Four big jumps, one after another.',bend:true,parts:[
 {look:2,path:[[26,0,0],[8,'jump',0,2],[14,0,0],[26,60,-1],[12,0,0],[9,'jump',0,2],[14,0,0],[28,-80,-1],[12,0,0],[10,'jump',0,2.4],[16,0,0],[30,60,0]],
  list:[[8,'run',27,0],[40,'man',26,0],[42,'bow',30,-10],[70,'fence',0],[95,'man',26,.9],[96,'shield',24,-.3],[98,'ball',36,1],[158,'run',25,.8],[160,'man',24,9],[176,'heart',0]]},
 {look:3,path:[[12,'jump',0,3],[16,0,0],[30,-70,0],[30,70,0],[30,0,0]],
  list:[[14,'bow',26,10],[26,'run',25,0],[29,'run',27,.8],[40,'man',24,-9],[56,'fence',0],[60,'shield',25,0],[63,'man',27,.8],[66,'bow',28,-10],[74,'ball',32,-1],[92,'rock',0],[93,'rock',1]]},
 {look:6,path:[[10,'jump',0,2.2],[16,0,0],[28,-60,0],[9,'jump',0,2],[16,0,0],[30,60,0],[18,0,0]],
  list:[[20,'heart',0],[22,'man',26,-9],[66,'run',26,0],[70,'bow',28,-10],[84,'fence',0],[82,'shield',25,0],[100,'rock',0]]}]},
{name:'The long climb',say:'Knights on every side.',bend:true,mid:[0,24,-16],parts:[
 {look:6,path:[[24,0,0],[84,-300,10],[18,0,0]],
  list:[[4,'man',26,.8],[6,'man',28,-.8],[26,'run',25,9.5],[32,'bow',32,10],[38,'fence',0],[48,'rock',0],[54,'shield',25,0],[60,'gift',2.7,'ice'],[68,'man',24,.8],[70,'man',25,-.8],[66,'bow',30,10],[71,'bomb',26,0],[84,'ball',34,0],[104,'heart',1]]},
 {look:4,path:[[14,'jump',1,3.6],[18,0,0],[30,60,0],[30,-70,0],[14,0,0],[9,'jump',0,2],[16,0,0],[28,50,0],[30,0,0]],
  list:[[20,'man',25,9],[24,'man',26,0],[27,'run',27,.8],[45,'block',3.7],[34,'hide',27,0],[50,'rock',1],[50,'rock',0],[56,'man',25,-9],[62,'ball',36,-1],[68,'bow',30,10],[80,'man',24,0],[74,'heart',0],[108,'shield',26,0],[117,'bow',29,-10],[118,'run',28,.8],[124,'run',28,-.8],[136,'bow',28,-10],[140,'shield',24,0],[150,'fence',0]]},
 {look:3,path:[[10,'jump',0,2.2],[16,0,0],[30,-60,0],[30,60,0],[24,0,0]],
  list:[[20,'heart',0],[22,'man',26,.8],[34,'bow',28,10],[42,'fence',0],[50,'shield',25,0],[62,'bomb',27,0],[70,'rock',0],[70,'rock',-1],[72,'run',25,.8]]}]},
{name:'The king',say:'Everyone is here. Break his shield, then hit him five times.',bend:true,castle:true,mid:null,parts:[
 {look:3,path:[[26,0,0],[30,60,1],[30,-75,0],[16,0,0]],
  list:[[4,'man',26,.8],[5,'man',28,-.8],[18,'bow',30,-10],[34,'fence',0],[38,'shield',25,0],[52,'rock',0],[52,'rock',-1],[42,'man',27,9],[58,'bow',28,10],[60,'ball',36,0],[62,'run',26,-9],[74,'run',27,0]]},
 {look:6,path:[[12,'jump',1,3],[16,0,0],[30,60,1],[30,-60,0],[16,0,0]],
  list:[[20,'heart',0],[22,'man',26,.9],[30,'ball',38,-1],[38,'bow',28,-10],[56,'fence',0],[56,'shield',25,0],[66,'run',26,-9],[72,'rock',0],[72,'rock',1]]},
 {look:4,stop:119,path:[[17,'jump',2,4.6],[20,0,0],[30,-70,0],[32,75,0],[50,0,0]],
  list:[[24,'gift',-2.7,'triple'],[24,'man',26,.9],[25,'man',27,-.9],[26,'bomb',28,0],[51,'block',-3.7],[42,'shield',28,0],[44,'man',26,9],[62,'bow',26,-10],[56,'shield',27,0],[64,'rock',0],[72,'run',28,.8],[78,'man',25,9],[84,'fence',0],[92,'gift',2.7,'fire'],[100,'tip','The king! Break his shield, then hit him five times'],[100,'king',31,0],[104,'man',25,9],[108,'run',24,9],[114,'run',22,-9]]}]}];

/* how hard each level is: 0 is gentle, 2 is brisk, 4 is very fast. Tuned with tools/sim.js to the pass rates in GOAL (share of tries that finish) */
const HARD=[1.7,1.9,2,2.7,1.75,2.4,2.75,2.3,2.35,2.5,2.7,3.4];
const GOAL=[.90,.83,.75,.68,.61,.54,.44,.36,.29,.22,.15,.10];
/* the same two for Kids mode: below 0 is slower than the gentlest normal level. KIDS_GOAL counts young children only */
const KIDS=[0,0,.2,.8,.3,1,.8,-.9,.2,.1,-1,-.55];
const KIDS_GOAL=[.97,.94,.91,.88,.85,.82,.79,.75,.72,.68,.64,.60];
