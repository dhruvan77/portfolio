import { PROJECTS } from '../data/projects';
import { SKILLS } from '../data/skills';
import { ProjectSlug, SkillItem } from '../data/types';

export interface ConstellationNode {
  skill: SkillItem;
  position: [number, number, number];
}

export interface ConstellationEdge {
  fromSkillId: string;
  toProjectSlug: ProjectSlug;
}

/**
 * Deterministic spherical-layered layout for the 3D Skills Constellation.
 * Inner shell = Working experience, middle shell = Project experience, outer shell = Familiar with.
 */
export function computeConstellationLayout(): {
  nodes: ConstellationNode[];
  projectAnchors: Record<ProjectSlug, [number, number, number]>;
  edges: ConstellationEdge[];
} {
  const levelRadius: Record<SkillItem['level'], number> = {
    working: 3.1,
    project: 5.0,
    familiar: 6.7,
  };

  const levelBuckets: Record<SkillItem['level'], SkillItem[]> = {
    working: [],
    project: [],
    familiar: [],
  };

  for (const skill of SKILLS) {
    levelBuckets[skill.level].push(skill);
  }

  const nodes: ConstellationNode[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  (['working', 'project', 'familiar'] as const).forEach((level, ringIdx) => {
    const bucket = levelBuckets[level];
    const radius = levelRadius[level];
    bucket.forEach((skill, idx) => {
      const t = (idx + 0.5) / bucket.length;
      const y = (1 - 2 * t) * (radius * 0.58);
      const planarRadius = Math.sqrt(Math.max(0.4, radius * radius - y * y));
      const theta = idx * goldenAngle + ringIdx * 1.1;
      const x = Math.cos(theta) * planarRadius;
      const z = Math.sin(theta) * planarRadius;
      nodes.push({
        skill,
        position: [Number(x.toFixed(3)), Number(y.toFixed(3)), Number(z.toFixed(3))],
      });
    });
  });

  // Five project anchor monoliths arranged on an outer equatorial ring
  const projectAnchors = {} as Record<ProjectSlug, [number, number, number]>;
  PROJECTS.forEach((project, index) => {
    const angle = (index / PROJECTS.length) * Math.PI * 2 - Math.PI / 2;
    const r = 8.4;
    projectAnchors[project.slug] = [
      Number((Math.cos(angle) * r).toFixed(3)),
      index % 2 === 0 ? 0.6 : -0.5,
      Number((Math.sin(angle) * r).toFixed(3)),
    ];
  });

  const edges: ConstellationEdge[] = [];
  for (const skill of SKILLS) {
    for (const slug of skill.linkedProjects) {
      edges.push({ fromSkillId: skill.id, toProjectSlug: slug });
    }
  }

  return { nodes, projectAnchors, edges };
}

export function getHighlightedSets(selection: {
  selectedSkillId: string | null;
  selectedProjectSlug: ProjectSlug | null;
}): {
  activeSkillIds: Set<string>;
  activeProjectSlugs: Set<ProjectSlug>;
} {
  const activeSkillIds = new Set<string>();
  const activeProjectSlugs = new Set<ProjectSlug>();

  if (selection.selectedSkillId) {
    const skill = SKILLS.find((s) => s.id === selection.selectedSkillId);
    if (skill) {
      activeSkillIds.add(skill.id);
      skill.linkedProjects.forEach((slug) => activeProjectSlugs.add(slug));
    }
  } else if (selection.selectedProjectSlug) {
    activeProjectSlugs.add(selection.selectedProjectSlug);
    for (const skill of SKILLS) {
      if (skill.linkedProjects.includes(selection.selectedProjectSlug)) {
        activeSkillIds.add(skill.id);
      }
    }
  }

  return { activeSkillIds, activeProjectSlugs };
}
