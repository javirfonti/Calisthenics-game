// Índices fijos para que el formato de las partidas no dependa de la interfaz.
export const attrs=['Empuje','Tirón','Core','Técnica','Piernas','Fuerza general']
export const signs=['muscle','pull','abs','aim','boot','bolt']
export const colors=['#5ce4b5','#72bcff','#ff9869','#bb9cff','#ff7dab','#ffcf45']
export const muscles=[0,1,2,4]
export const exercise=[
 // nombre, nivel, atributo, base, técnica, periodo en segundos, animación
 ['Flexiones',1,0,1,.10,.91,2],
 ['Sentadillas',1,4,1,.09,.93,7],
 ['Flexiones diamante',2,0,2,.19,1.24,8],
 ['Fondos',3,0,3,.32,1.64,1],
 ['Dominadas',4,1,3,.32,1.6,0],
 ['Elevaciones de piernas',5,2,2,.22,1.145,9],
 ['Zancadas',6,4,2,.24,1.16,10],
 ['Dominadas explosivas',8,1,5,.5,2.4,11]
]
// Variante de fondos. Las anillas permiten trabajar más técnica a cambio de una repetición más lenta.
export const ringDips=['Fondos en anillas',8,0,3,.83,1.96,15]
export const skills=[
 // nombre, nivel, requisitos/s, puntos/s, animación
 ['L-sit',6,[50,0,100,30],[.5,0,2,.5],12],
 ['Handstand',8,[200,0,100,100],[1,0,.5,2],4],
 ['Muscle-up',10,[100,300,50,100],[.5,1.75,.25,1.5],3],
 ['Front Lever',15,[50,500,300,150],[.25,2.25,1,1],5],
 ['Human Flag',20,[400,400,300,250],[1.5,1.5,1,1],13],
 ['One Arm Pull-up',25,[100,1500,200,400],[.25,3.25,.5,1.5],14],
 ['Full Planche',35,[2000,100,1000,1000],[2.75,.25,1,2],6]
]
export const masteryGoals=[10,30,90,240,600]
export const days=[
 ['Excelente',1.2,5],['Muy bueno',1.15,15],['Bueno',1.1,20],['Normal',1,30],
 ['Flojo',.95,15],['Malo',.9,10],['Muy malo',.85,5]
]
export const zones=[
 ['Parque urbano',1,0,'Ejercicios básicos y primeras skills'],
 ['Gimnasio',8,3,'Fondos en anillas y dominadas explosivas'],
 ['Centro de alto rendimiento',15,4,'Entrenamiento profesional y circuitos'],
 ['Arena de élite',25,5,'Copa semanal y habilidades extremas']
]
export const parks=[['Atardecer',1],['Bahía lunar',4],['Cumbre dorada',8]]
export const nodeNames=['Potencia de empuje','Potencia de tirón','Desarrollo del core','Control corporal','Potencia de piernas','Fuerza global']
export const basePrices=[25,25,25,15,25,12]
export const branches=[
 [['Resistencia','+50 % recuperación de empuje'],['Explosividad','+12 % en fondos y flexiones diamante'],['Maestría de empuje','+8 % de empuje en skills']],
 [['Agarre firme','+50 % recuperación de tirón'],['Tracción rápida','+12 % en dominadas y explosivas'],['Maestría de tirón','+8 % de tirón en skills']],
 [['Estabilidad','+50 % recuperación del core'],['Compresión','+12 % en elevaciones de piernas'],['Maestría de core','+8 % de core en skills']],
 [['Coordinación','+12 % de técnica en ejercicios'],['Equilibrio','+10 % de técnica en skills'],['Fluidez','−20 % de espera entre skills']],
 [['Movilidad','+50 % recuperación de piernas'],['Impulso','+12 % en sentadillas y zancadas'],['Salida rápida','+8 % de velocidad en carreras, hasta 150 %']],
 [['Plan de equipo','+10 % de producción automática'],['Constancia','60 % de producción en tu ausencia'],['Plan integral','+20 % de recuperación de todos los grupos']]
]
export const coach=[
 // nombre, nivel, atributo (-1 = todos), coste, límite, dibujo
 ['Principiante',3,0,18,6,'muscle'],['Tirón',4,1,30,6,'pull'],
 ['Core',5,2,38,6,'abs'],['Técnica',6,3,48,6,'aim'],
 ['Piernas',7,4,65,6,'boot'],['Profesional',15,-1,680,3,'medal']
]
export const rarities=['Común','Poco común','Raro','Épico','Legendario']
export const gear=[
 // nombre, nivel, precio en FG, rareza, efecto, icono
 ['Barra de dominadas',4,24,0,'+5 % tirón','pull'],
 ['Paralelas',3,15,0,'+5 % empuje','bars'],
 ['Anillas',8,75,2,'+5 % técnica y fondos en anillas','rings'],
 ['Chaleco lastrado',12,255,3,'+10 % en ejercicios','vest'],
 ['Cinturón lastrado',16,490,3,'+10 % tirón','weight'],
 ['Esterilla',5,28,0,'+5 % core','mat'],
 ['Zapatillas',2,8,1,'+5 % piernas','boot'],
 ['Magnesio',2,10,0,'+10 % de recuperación de tirón','chalk'],
 ['Banda elástica',3,18,1,'+10 % de recuperación de empuje','band'],
 ['Muñequeras',7,50,1,'+10 % de recuperación del core','wrap'],
 ['Rutina guiada',10,130,2,'+5 % de fuerza general','watch'],
 ['Lastre extra',15,420,2,'+5 % de fuerza general','weight'],
 ['Equipo de élite',25,1400,4,'+5 % en skills','medal'],
 ['Agarre de acero',20,850,3,'+5 % a los puntos de los entrenadores','glove'],
 ['Club de calistenia',30,2500,4,'+10 % a los puntos de los entrenadores','cup']
]
export const elite=[
 ['Memoria muscular','+10 % de producción general','muscle'],
 ['Dominio avanzado','+10 % en skills','star'],
 ['Recuperación superior','+20 % de recuperación','fire'],
 ['Técnica superior','+10 % de técnica','aim'],
 ['Experiencia acumulada','+10 % de XP de actividad','medal']
]
export const ranks=['Novato','Iniciado','Aprendiz','Atleta','Especialista','Veterano','Maestro','Titán','Leyenda']
export const rank=l=>ranks[[2,4,6,10,15,20,25,35].filter(n=>l>=n).length]
export const unlocks=[...exercise.map(m=>[m[0],m[1],'exercise']),...skills.map(m=>[m[0],m[1],'skills']),...zones.slice(1).map(z=>[z[0],z[1],'zones'])].sort((a,b)=>a[1]-b[1])

export const awards=[
 // nombre, descripción, condición, imagen, XP
 ['Primera flexión','Completa tu primera flexión.',s=>s.life.ex[0]>0,'muscle',3],
 ['Primer tirón','Haz una dominada.',s=>s.life.ex[4]>0,'pull',5],
 ['Manos a la obra','Mejora un atributo.',s=>s.up.some(Boolean),'chalk',5],
 ['Piloto automático','Contrata a un entrenador.',s=>s.team.some(Boolean),'watch',5],
 ['En llamas','Llega a un combo ×5.',s=>s.life.best>=40,'fire',5],
 ['Centenario','Suma 100 repeticiones.',s=>s.life.reps>=100,'glove',10],
 ['Club de los mil','Consigue 1000 puntos de atributos.',s=>s.life.points.slice(0,5).reduce((a,b)=>a+b,0)>=1000,'badge',12],
 ['Equilibrista','Desbloquea la primera skill.',s=>s.life.level>=6,'star',10],
 ['Imparable','Encadena 150 repeticiones.',s=>s.life.best>=150,'bolt',12],
 ['Por encima de la barra','Completa un segundo de muscle-up.',s=>s.stats[2].time>0,'rings',15],
 ['Bandera horizontal','Aguanta un segundo de Front Lever.',s=>s.stats[3].time>0,'flag',25],
 ['A una mano','Practica la One Arm Pull-up.',s=>s.stats[5].time>0,'pull',40],
 ['Contra la gravedad','Aguanta la Full Planche.',s=>s.stats[6].time>0,'cup',60],
 ['Constante','Realiza 100 ejecuciones de skills.',s=>s.stats.reduce((a,b)=>a+b.runs,0)>=100,'watch',70],
 ['Sin límites','Acumula 10 000 s de skills.',s=>s.stats.reduce((a,b)=>a+b.time,0)>=10000,'medal',100],
 ['Puro empuje','Genera 100 000 de empuje.',s=>s.life.points[0]>=100000,'muscle',75],
 ['El primer millón','Genera un millón de fuerza general.',s=>s.life.points[5]>=1e6,'chest',100],
 ['Coleccionista','Consigue todo el equipo.',s=>s.equip.every(Boolean),'vest',50],
 ['Mil repeticiones','Suma 1000 repeticiones.',s=>s.life.reps>=1000,'weight',30],
 ['Todoterreno','Entrena todos los ejercicios y skills.',s=>s.life.ex.every(Boolean)&&s.stats.every(a=>a.time),'cup',50],
 ['Misión cumplida','Completa 17 misiones.',s=>s.life.quests>=17,'flag',75],
 ['Leyenda de la barra','Vuelve a empezar con prestigio.',s=>s.life.resets>0,'star',15],
 ['Velocista','Gana una carrera contra tres rivales.',s=>s.life.wins>0,'boot',15]
]
