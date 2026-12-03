import test from 'node:test';
import assert from 'node:assert/strict';
import { statusHorario, interpretarHorario } from '../shared/horario.js';
import { distanciaKm, formatarDistancia } from '../shared/geo.js';

// Datas em UTC-3 (Brasília): 2026-11-30 é segunda-feira.
const em = (iso) => new Date(`${iso}-03:00`);
const HORARIO = 'Segunda a quinta, 7h30 às 12h e 13h às 18h\nSexta, 7h30 às 12h e 13h às 17h';

test('horário: aberto dentro da faixa e informa o fechamento', () => {
  assert.deepEqual(statusHorario(HORARIO, em('2026-11-30T09:00:00')), { aberto: true, detalhe: 'fecha às 12h' });
  assert.deepEqual(statusHorario(HORARIO, em('2026-11-30T17:59:00')), { aberto: true, detalhe: 'fecha às 18h' });
});

test('horário: fechado no almoço informa a reabertura', () => {
  assert.deepEqual(statusHorario(HORARIO, em('2026-11-30T12:30:00')), { aberto: false, detalhe: 'abre às 13h' });
});

test('horário: fechado depois do expediente e no fim de semana', () => {
  assert.equal(statusHorario(HORARIO, em('2026-11-30T18:00:00')).aberto, false);
  assert.equal(statusHorario(HORARIO, em('2026-12-05T10:00:00')).aberto, false); // sábado
});

test('horário: dias diferentes na mesma tabela', () => {
  assert.equal(statusHorario(HORARIO, em('2026-12-04T16:30:00')).aberto, true); // sexta
  assert.equal(statusHorario(HORARIO, em('2026-12-04T17:30:00')).aberto, false);
});

test('horário: intervalo que atravessa o domingo', () => {
  assert.equal(statusHorario('Segunda a domingo, 6h às 22h', em('2026-12-06T10:00:00')).aberto, true);
  assert.equal(statusHorario('Sexta a segunda, 8h às 12h', em('2026-12-06T09:00:00')).aberto, true); // domingo
  assert.equal(statusHorario('Sexta a segunda, 8h às 12h', em('2026-12-02T09:00:00')).aberto, false); // quarta
});

test('horário: texto desconhecido não gera selo', () => {
  assert.equal(interpretarHorario('Consulte o local'), null);
  assert.equal(statusHorario('', new Date()), null);
});

test('horário: usa o fuso de Brasília, não o do visitante', () => {
  // 12:00 UTC = 09:00 em Brasília
  assert.equal(statusHorario('Segunda a domingo, 8h às 10h', new Date('2026-11-30T12:00:00Z')).aberto, true);
});

test('geo: distância e formatação', () => {
  const joinville = { lat: -26.3044, lng: -48.8487 };
  const saguacu = { lat: -26.2839, lng: -48.8431 };
  const km = distanciaKm(joinville, saguacu);
  assert.ok(km > 2 && km < 2.6, `esperava ~2,3 km, veio ${km}`);
  assert.equal(distanciaKm(joinville, joinville), 0);
  assert.equal(formatarDistancia(0.43), '430 m');
  assert.equal(formatarDistancia(3.24), '3,2 km');
});
