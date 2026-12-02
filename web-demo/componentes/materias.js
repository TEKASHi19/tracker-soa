// Color determinista por materia (paleta pensada para claro y oscuro).
window.colorMateria = (function(){
  const paleta = [
    {bg:'#e8e6fb', ink:'#4b45c7', pin:'#6a62e0'}, // violeta
    {bg:'#e2f1ec', ink:'#1f7a68', pin:'#2e9e86'}, // teal
    {bg:'#fdeadd', ink:'#b5591f', pin:'#d9772f'}, // ámbar
    {bg:'#fde6ea', ink:'#b63a54', pin:'#dd5571'}, // rosa
    {bg:'#e3eefb', ink:'#2a5fa8', pin:'#3c7bd1'}, // azul
    {bg:'#edeef0', ink:'#51566b', pin:'#747a92'}, // gris
    {bg:'#eaf3dd', ink:'#5a7a1f', pin:'#7aa033'}, // verde
    {bg:'#fbe8f6', ink:'#a63a92', pin:'#cc55b4'}  // magenta
  ];
  const osc = [
    {bg:'rgba(139,134,255,.16)', ink:'#aba7ff', pin:'#8b86ff'},
    {bg:'rgba(76,192,166,.16)',  ink:'#5fd3b8', pin:'#4cc0a6'},
    {bg:'rgba(224,165,62,.16)',  ink:'#edb766', pin:'#e0a53e'},
    {bg:'rgba(240,121,127,.16)', ink:'#f49aa0', pin:'#f0797f'},
    {bg:'rgba(96,160,235,.16)',  ink:'#88baf0', pin:'#60a0eb'},
    {bg:'rgba(150,158,180,.16)', ink:'#b2b8cc', pin:'#969eb4'},
    {bg:'rgba(138,180,70,.18)',  ink:'#aecb7a', pin:'#8ab446'},
    {bg:'rgba(210,110,190,.16)', ink:'#dd94d0', pin:'#d26ebe'}
  ];
  function idx(s){ s=s||'General';
    if(window.MATERIA_IDX && (s in window.MATERIA_IDX)) return window.MATERIA_IDX[s];
    let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h%8; }
  return function(materia){
    const oscuro = document.documentElement.getAttribute('data-theme')==='dark';
    return (oscuro?osc:paleta)[idx(materia)];
  };
})();
