import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHashRoute,
  CHAMBER_SEQUENCE,
  composeMailtoUrl,
  cycleGateIndex,
  parseHashRoute,
  stepChamber,
} from './routing';
import { computeConstellationLayout, getHighlightedSets } from './skillsGraph';
import { PROJECTS } from '../data/projects';

test('hash routing parses hub, chambers, and deep project routes accurately', () => {
  assert.deepEqual(parseHashRoute(''), { chamber: 'hub', projectSlug: null });
  assert.deepEqual(parseHashRoute('#/'), { chamber: 'hub', projectSlug: null });
  assert.deepEqual(parseHashRoute('#/about'), { chamber: 'about', projectSlug: null });
  assert.deepEqual(parseHashRoute('#/projects'), { chamber: 'projects', projectSlug: null });
  assert.deepEqual(parseHashRoute('#/projects/kestrel'), {
    chamber: 'projects',
    projectSlug: 'kestrel',
  });
  assert.deepEqual(parseHashRoute('#/projects/nonexistent'), {
    chamber: 'projects',
    projectSlug: null,
  });
  assert.deepEqual(parseHashRoute('#/unknown-chamber'), {
    chamber: 'hub',
    projectSlug: null,
  });
});

test('hash route builder formats canonical hashes', () => {
  assert.equal(buildHashRoute('hub'), '#/');
  assert.equal(buildHashRoute('lab'), '#/lab');
  assert.equal(buildHashRoute('projects', 'finwise-ai'), '#/projects/finwise-ai');
});

test('gate cycling wraps cleanly across six chambers', () => {
  assert.equal(cycleGateIndex(0, -1), 5);
  assert.equal(cycleGateIndex(5, 1), 0);
  assert.equal(cycleGateIndex(2, 1), 3);
});

test('scroll chapter stepping advances sequentially and clamps at ends', () => {
  assert.equal(CHAMBER_SEQUENCE.length, 7);
  assert.equal(stepChamber('hub', -1), 'hub');
  assert.equal(stepChamber('hub', 1), 'about');
  assert.equal(stepChamber('about', 1), 'projects');
  assert.equal(stepChamber('archive', 1), 'contact');
  assert.equal(stepChamber('contact', 1), 'contact');
  assert.equal(stepChamber('contact', -1), 'archive');
});

test('mailto composer encodes subject and message without faking a backend', () => {
  const url = composeMailtoUrl({
    email: 'dhruvans777@gmail.com',
    subject: 'Internship Inquiry',
    name: 'Alex',
    message: 'Interested in Kestrel.',
  });
  assert.ok(url.startsWith('mailto:dhruvans777@gmail.com?'));
  assert.ok(url.includes('subject=Internship%20Inquiry'));
  assert.ok(url.includes('From%3A%20Alex'));
});

test('truthfulness invariants hold across project data', () => {
  assert.deepEqual(
    PROJECTS.map((p) => p.slug),
    ['kestrel', 'room-in-the-box', 'little-things-studio', 'finwise-ai', 'green-ai'],
  );
  const kestrel = PROJECTS[0];
  assert.equal(kestrel.notPublicYet, true);
  assert.equal(kestrel.links.length, 0);

  const greenAi = PROJECTS[4];
  assert.equal(greenAi.links[0]?.label, 'Team repository');
  assert.ok(greenAi.links[0]?.href.includes('Anirudh-J-bit/Reverie'));
});

test('skills constellation layout and bidirectional highlight sets stay consistent', () => {
  const { nodes, projectAnchors, edges } = computeConstellationLayout();
  assert.ok(nodes.length >= 35);
  assert.equal(Object.keys(projectAnchors).length, 5);
  assert.ok(edges.length > 50);

  const byProject = getHighlightedSets({
    selectedSkillId: null,
    selectedProjectSlug: 'kestrel',
  });
  assert.ok(byProject.activeSkillIds.has('drizzle'));
  assert.ok(byProject.activeSkillIds.has('sw-web-push'));
  assert.ok(byProject.activeProjectSlugs.has('kestrel'));

  const bySkill = getHighlightedSets({
    selectedSkillId: 'tool-calling',
    selectedProjectSlug: null,
  });
  assert.ok(bySkill.activeProjectSlugs.has('finwise-ai'));
  assert.equal(bySkill.activeProjectSlugs.size, 1);
});
