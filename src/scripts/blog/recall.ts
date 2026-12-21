import { supabase, supabaseConfigured } from '../../lib/blog/supabase';
import { GRADES, intervalLabel, schedule, type Grade } from '../../lib/recall/schedule';
import { adminSession, adminUrl } from './auth';

interface Card {
  id: string;
  book: string;
  author: string;
  kind: 'question' | 'highlight';
  front: string;
  back: string;
  due_at: string;
  interval_days: number;
  ease: number;
  reps: number;
  lapses: number;
}

// A day's review stays short so it gets done: due cards first, oldest due first.
const SESSION_SIZE = 10;

const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel)!;
let queue: Card[] = [];
let done = 0;

export async function initRecall() {
  const gate = $<HTMLElement>('[data-gate]');
  if (!supabaseConfigured) {
    gate.textContent = 'Supabase is not configured for this deployment.';
    return;
  }
  document.querySelectorAll<HTMLAnchorElement>('[data-admin-link]').forEach((a) => (a.href = adminUrl()));
  const session = await adminSession();
  gate.hidden = true;
  if (!session) {
    $<HTMLElement>('[data-signin]').hidden = false;
    return;
  }
  $<HTMLElement>('[data-view="recall"]').hidden = false;
  $('[data-reveal]').addEventListener('click', reveal);
  $<HTMLFormElement>('[data-add]').addEventListener('submit', addCard);
  await Promise.all([loadQueue(), loadBooks()]);
}

async function loadQueue() {
  const status = $<HTMLElement>('[data-status]');
  const { data, error, count } = await supabase()
    .from('recall_cards')
    .select('id,book,author,kind,front,back,due_at,interval_days,ease,reps,lapses', { count: 'exact' })
    .eq('suspended', false)
    .lte('due_at', new Date().toISOString())
    .order('due_at', { ascending: true })
    .limit(SESSION_SIZE);
  if (error) {
    status.textContent = `Couldn't load cards: ${error.message}`;
    return;
  }
  queue = data as Card[];
  status.textContent = queue.length ? `${count} due${count && count > queue.length ? `, showing ${queue.length}` : ''}.` : '';
  show();
}

function show() {
  const card = queue[0];
  const el = $<HTMLElement>('[data-card]');
  if (!card) {
    el.hidden = true;
    $<HTMLElement>('[data-status]').textContent = done ? `Done for today: ${done} reviewed.` : 'Nothing due. Come back tomorrow.';
    return;
  }
  el.hidden = false;
  $('[data-card-book]').textContent = card.author ? `${card.book} · ${card.author}` : card.book;
  $('[data-card-kind]').textContent = card.kind === 'highlight' ? 'Highlight: what was this about?' : 'Question';
  $('[data-card-front]').textContent = card.front;
  const back = $<HTMLElement>('[data-card-back]');
  back.textContent = card.back || (card.kind === 'highlight' ? 'Think about where it came from and why you marked it.' : 'No answer written.');
  back.hidden = true;
  $<HTMLElement>('[data-reveal]').hidden = false;
  const grades = $<HTMLElement>('[data-grades]');
  grades.hidden = true;
  grades.replaceChildren(
    ...GRADES.map(({ grade, label }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'admin-button';
      b.append(label, Object.assign(document.createElement('small'), { textContent: intervalLabel(schedule(card, grade).interval_days) }));
      b.addEventListener('click', () => gradeCard(card, grade));
      return b;
    }),
  );
}

function reveal() {
  $<HTMLElement>('[data-card-back]').hidden = false;
  $<HTMLElement>('[data-reveal]').hidden = true;
  $<HTMLElement>('[data-grades]').hidden = false;
}

async function gradeCard(card: Card, grade: Grade) {
  const next = schedule(card, grade);
  const status = $<HTMLElement>('[data-status]');
  const { error } = await supabase().from('recall_cards').update(next).eq('id', card.id);
  if (error) {
    status.textContent = `Couldn't save: ${error.message}`;
    return;
  }
  await supabase().from('recall_reviews').insert({ card_id: card.id, grade, interval_days: next.interval_days });
  done += 1;
  queue.shift();
  status.textContent = `${done} reviewed.`;
  show();
}

async function loadBooks() {
  const { data } = await supabase().from('recall_cards').select('book').limit(1000);
  const books = [...new Set((data ?? []).map((r) => r.book))].sort();
  $('[data-books]').replaceChildren(...books.map((b) => Object.assign(document.createElement('option'), { value: b })));
}

async function addCard(event: SubmitEvent) {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const f = new FormData(form);
  const status = $<HTMLElement>('[data-add-status]');
  const { error } = await supabase().from('recall_cards').insert({
    book: String(f.get('book')).trim(),
    front: String(f.get('front')).trim(),
    back: String(f.get('back')).trim(),
    kind: 'question',
    source: 'manual',
  });
  if (error) {
    status.textContent = `Couldn't add: ${error.message}`;
    return;
  }
  status.textContent = 'Added. It shows up in today’s review.';
  form.reset();
  await Promise.all([loadQueue(), loadBooks()]);
}
