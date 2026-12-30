// One list for the picture and the sound. start, end, film, second the film starts at, zoom from, zoom to, zoom centre x and y (0 to 1)
const CUT=[[5.6,8.15,'sit',0,1,1.10,.5,.86],[8.15,12.3,'type',0,1.05,1,.5,.5],[12.3,16.25,'kit',0,1,1.06,.5,.55],[16.25,19.7,'dark',0,1,1.10,.45,.42],[19.7,21.25,'mug',.35,1,1.06,.8,.8],[21.25,23.75,'mug',4,1.08,1.2,.6,.95],[25.95,28.45,'boss',1.8,1,1.05,.5,.5]],GRID=2.1,BOSS=23.75,END=28.45,LAST=36.2;
// the pauses of the voice are cut to fit the pictures: from second, to second, new place
const VOICE=[[.13,1.8,.25],[2.86,4.07,2.2],[4.98,6.66,3.85],[7.38,8.82,5.75],[9.32,10.18,8.1],[10.5,13.2,9.1],[13.82,14.75,12.4],[14.8,15.85,13.3],[16.17,17.72,14.55],[18.45,19.6,16.45],[19.87,21.05,17.8],[22.18,23.22,19.85],[23.89,25.28,21.35],[26.1,26.78,23.95],[26.98,28.24,24.7],[28.79,29.7,28.55],[30.22,32.72,29.8],[33.04,34.96,32.5],[35.25,36.28,34.75]];
if(typeof module=='object')module.exports={CUT,VOICE,GRID,BOSS,END,LAST};
