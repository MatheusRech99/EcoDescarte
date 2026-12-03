// `cor` é usada na interface (chips, tags, pinos). `id` e `rotulo` também são usados pela API.
export const CATEGORIAS = [
  { id: 'baterias', rotulo: 'Baterias e pilhas', cor: '#9a6000' },
  { id: 'computadores', rotulo: 'Computadores e monitores', cor: '#1565c0' },
  { id: 'celulares', rotulo: 'Celulares e tablets', cor: '#7b3fc4' },
  { id: 'eletrodomesticos', rotulo: 'Eletrodomésticos', cor: '#c2410c' },
];

export const IDS_CATEGORIAS = CATEGORIAS.map((c) => c.id);
export const ROTULO_POR_ID = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.rotulo]));
export const COR_POR_ID = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.cor]));
