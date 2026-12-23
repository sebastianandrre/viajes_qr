// Se usa solo mientras data.json no traiga la carta
const PLANTILLA = `fecha: 25 de diciembre de 2026

# Mi Valentina:

[Cómo empezó todo: el primer recuerdo que quieres contarle.]

[Lo que admiras de ella y lo que ha cambiado desde que están juntos.]

[Lo que deseas para los dos el próximo año.]

Con todo mi amor,
Sebastián

PD: [Un detalle que solo ustedes dos entiendan.]`;

export function initCarta(carta) {
  const el = document.getElementById('carta-content');
  const raw = typeof carta === 'string' ? carta : carta?.texto || carta?.cuerpo || carta?.contenido || carta?.html;
  const text = (raw || PLANTILLA).replace(/\r/g, '').trim();
  const paper = document.createElement('div');
  paper.className = 'letter';
  if (text.startsWith('<')) paper.innerHTML = text;
  else text.split(/\n\s*\n/).forEach(block => {
    const title = block.match(/^#+\s*(.+)$/);
    const node = document.createElement(title ? 'h2' : 'p');
    node.textContent = title ? title[1] : block.replace(/^fecha:\s*/i, '');
    if (/^fecha:/i.test(block)) node.className = 'fecha';
    else if (/^(con |te |tuyo|siempre)[^\n]*,\n/i.test(block)) node.className = 'firma';
    else if (/^p\.?d\.?:/i.test(block)) node.className = 'posdata';
    else if (!title) node.className = 'texto';
    paper.append(node);
  });

  const envelope = document.createElement('button');
  envelope.type = 'button'; envelope.className = 'envelope';
  envelope.innerHTML = '<i></i><span>Para Valentina</span>';
  envelope.onclick = () => {
    envelope.classList.add('opening');
    setTimeout(() => el.replaceChildren(paper), 650);
  };
  el.replaceChildren(envelope);
}