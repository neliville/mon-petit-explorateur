// Chargement et normalisation du référentiel pédagogique versionné.
import manifest from '../../data/curriculum/2026-2027/ce1/manifest.json';
import french from '../../data/curriculum/2026-2027/ce1/french.json';
import mathematics from '../../data/curriculum/2026-2027/ce1/mathematics.json';
import other from '../../data/curriculum/2026-2027/ce1/other-subjects.json';
import sources from '../../data/curriculum/2026-2027/ce1/sources.json';

function normalize(file) {
  return file.skills.map((s) => ({
    grade: manifest.grade,
    curriculumVersion: manifest.curriculumVersion,
    subject: s.subject ?? file.subject,
    periodType: 'recommended',
    prerequisites: [],
    difficultyLevels: s.generator ? [1, 2, 3] : [],
    assessmentModes: s.generator ? ['interactive', 'manual'] : ['manual'],
    generator: null,
    ...s,
    source: s.source ?? file.defaultSource,
  }));
}

export const SKILLS = [...normalize(french), ...normalize(mathematics), ...normalize(other)];
export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const WORLDS = manifest.worlds;
export const SUBJECT_LABELS = manifest.subjects;
export const DOMAIN_LABELS = manifest.domains;
export const CURRICULUM = { ...manifest, sources: sources.sources, checkedOn: sources.checkedOn };

export const isInteractive = (skill) => Boolean(skill?.generator);
export const interactiveSkills = () => SKILLS.filter(isInteractive);
export const skillsOfSubject = (subject) => SKILLS.filter((s) => s.subject === subject);

export function domainsOfSubject(subject) {
  const seen = [];
  for (const s of skillsOfSubject(subject)) if (!seen.includes(s.domain)) seen.push(s.domain);
  return seen;
}

export const worldOfSkill = (skill) => WORLDS.find((w) => w.subject === skill.subject);
