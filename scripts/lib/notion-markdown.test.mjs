import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blocksToMarkdown, pageToPost, pickSections, slugify } from './notion-markdown.mjs';

const rt = (text, annotations = {}) => [{ plain_text: text, annotations }];
const block = (type, text, extra = {}) => ({ type, [type]: { rich_text: rt(text, extra.annotations) }, ...extra });

const page = {
  id: 'page-1',
  properties: {
    Name: { type: 'title', title: rt('Life of Pi') },
    Author: { type: 'rich_text', rich_text: rt('Yann Martel') },
    Rating: { type: 'select', select: { name: '5 - Loved it' } },
  },
};

const blocks = [
  block('heading_2', 'While reading'),
  block('bulleted_list_item', 'private scribble'),
  block('heading_2', 'Summary'),
  block('paragraph', '2 to 3 sentences in your own words, written when you finish.', { annotations: { italic: true } }),
  block('paragraph', 'A boy survives the Pacific with a tiger. Then the story turns.'),
  block('heading_2', 'Takeaways'),
  block('numbered_list_item', 'Stories shape belief'),
  block('numbered_list_item', 'Survival needs routine'),
  block('heading_2', 'Recall questions'),
  block('bulleted_list_item', 'Q: secret'),
];

test('slugify', () => {
  assert.equal(slugify('Life of Pi'), 'life-of-pi');
  assert.equal(slugify('Les Misérables!'), 'les-miserables');
});

test('only public sections are kept', () => {
  const md = blocksToMarkdown(pickSections(blocks));
  assert.ok(md.includes('## Summary'));
  assert.ok(md.includes('## Takeaways'));
  assert.ok(!md.includes('private scribble'));
  assert.ok(!md.includes('secret'));
  assert.ok(!md.includes('2 to 3 sentences'), 'template hint dropped');
});

test('numbered lists count and stay tight', () => {
  const md = blocksToMarkdown(pickSections(blocks, ['Takeaways']));
  assert.equal(md, '## Takeaways\n\n1. Stories shape belief\n2. Survival needs routine');
});

test('inline formatting and links', () => {
  const md = blocksToMarkdown([{ type: 'paragraph', paragraph: { rich_text: [
    { plain_text: 'bold', annotations: { bold: true } },
    { plain_text: ' and ', annotations: {} },
    { plain_text: 'link', annotations: {}, href: 'https://example.com' },
  ] } }]);
  assert.equal(md, '**bold** and [link](https://example.com)');
});

test('pageToPost builds a draft book post', () => {
  const post = pageToPost(page, blocks);
  assert.equal(post.title, 'Life of Pi');
  assert.equal(post.slug, 'life-of-pi');
  assert.equal(post.status, 'draft');
  assert.deepEqual(post.tags, ['books']);
  assert.equal(post.excerpt, 'A boy survives the Pacific with a tiger.');
  assert.ok(post.content.startsWith('*by Yann Martel* · Rating: Loved it'));
});

import { recallQuestions } from './notion-markdown.mjs';

test('recall questions with nested or following answers', () => {
  const qa = [
    block('heading_2', 'Recall questions'),
    { ...block('bulleted_list_item', 'Q: Who is Richard Parker?'), id: 'b1', children: [block('bulleted_list_item', 'A: The tiger')] },
    { ...block('bulleted_list_item', 'Q: Which story does Pi ask us to choose?'), id: 'b2' },
    block('bulleted_list_item', 'A: The one with animals'),
    { ...block('bulleted_list_item', 'Q: '), id: 'b3' },
    block('heading_2', 'Other'),
    { ...block('bulleted_list_item', 'Q: not this one'), id: 'b4' },
  ];
  assert.deepEqual(recallQuestions(qa), [
    { front: 'Who is Richard Parker?', back: 'The tiger', ref: 'b1' },
    { front: 'Which story does Pi ask us to choose?', back: 'The one with animals', ref: 'b2' },
  ]);
});
