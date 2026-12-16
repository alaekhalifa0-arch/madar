// tex = file in /public/textures (Solar System Scope 2k set, see README)
export type P = { name:string; r:number; size:number; speed:number; tex:string; intro:string; facts:string[]; dia:string; day:string; year:string }
export const PLANETS: P[] = [
 {name:'Sun',r:0,size:4,speed:0,tex:'2k_sun.jpg',intro:'The star that holds the solar system together.',facts:['About 99.86% of the solar system mass','Fuses hydrogen into helium','Surface near 5,500 °C'],dia:'1,392,700 km',day:'~25 days',year:'—'},
 {name:'Mercury',r:8,size:.5,speed:.8,tex:'2k_mercury.jpg',intro:'Smallest planet, closest to the Sun.',facts:['Heavily cratered','Almost no atmosphere','Huge temperature swings'],dia:'4,879 km',day:'59 days',year:'88 days'},
 {name:'Venus',r:11,size:.9,speed:.6,tex:'2k_venus_surface.jpg',intro:'Thick clouds and a runaway greenhouse effect.',facts:['Hottest planet, ~465 °C','Rotates backwards','Pressure ~90× Earth'],dia:'12,104 km',day:'243 days',year:'225 days'},
 {name:'Earth',r:15,size:1,speed:.5,tex:'2k_earth_daymap.jpg',intro:'Our home, the only known world with life.',facts:['~71% water','One large moon','Protective magnetic field'],dia:'12,742 km',day:'24 h',year:'365.25 days'},
 {name:'Mars',r:19,size:.7,speed:.4,tex:'2k_mars.jpg',intro:'The red planet, a prime exploration target.',facts:['Olympus Mons volcano','Two small moons','Rovers explore it'],dia:'6,779 km',day:'24 h 37 min',year:'687 days'},
 {name:'Jupiter',r:27,size:2.8,speed:.22,tex:'2k_jupiter.jpg',intro:'The largest planet, a gas giant.',facts:['Great Red Spot storm','Dozens of moons','More massive than all other planets combined'],dia:'139,820 km',day:'~10 h',year:'11.9 years'},
 {name:'Saturn',r:36,size:2.4,speed:.17,tex:'2k_saturn.jpg',intro:'Famous for its ring system.',facts:['Rings are mostly water ice','Less dense than water','Titan has a thick atmosphere'],dia:'116,460 km',day:'~10.7 h',year:'29.5 years'},
 {name:'Uranus',r:44,size:1.5,speed:.12,tex:'2k_uranus.jpg',intro:'An ice giant tilted on its side.',facts:['Axis tilted ~98°','Faint rings','Methane gives the blue-green tint'],dia:'50,724 km',day:'~17 h',year:'84 years'},
 {name:'Neptune',r:51,size:1.5,speed:.1,tex:'2k_neptune.jpg',intro:'The distant, windy ice giant.',facts:['Winds above 2,000 km/h','Found by mathematical prediction','Triton orbits backwards'],dia:'49,244 km',day:'~16 h',year:'165 years'},
]
// scene -> backdrop video + whether the 3D canvas is shown over it
export const SCENES = [
 {id:'s0',eb:'مدار',title:'MADAR',text:'Your Universe. Your Community. Your Future.',video:'solar',gl:true},
 {id:'s1',eb:'01 · Explore',title:'Discover the Universe',text:'Fly through the solar system, follow guided tours, test yourself with space challenges.',video:'2k_stars_milky_way.jpg',gl:true},
 {id:'s2',eb:'02 · Academy',title:'Turn Curiosity into Knowledge',text:'Learning paths with short lessons, exercises, quizzes and challenges.',video:'saturn',gl:false},
 {id:'s3',eb:'03 · Campus',title:'Find Your Community',text:'Clubs, Crews, events, mentorship. Nobody explores alone.',video:'saturn',gl:false},
 {id:'s4',eb:'04 · Missions',title:'Build Something Real',text:'Practical challenges that feed your portfolio.',video:'blackhole',gl:false},
 {id:'s5',eb:'05 · Opportunities Radar',title:'Discover Your Next Destination',text:'Internships, scholarships, hackathons matched to you.',video:'solar',gl:true},
 {id:'s6',eb:'06 · My Orbit',title:'Your Journey, Your Achievements',text:'Your profile becomes a living portfolio. Your journey starts here. Explore your universe.',video:'blackhole',gl:true},
]
