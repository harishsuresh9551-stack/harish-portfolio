import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runSafeTerminalCommand } from '../src/components/DeveloperTerminalModal';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { PORTFOLIO_KNOWLEDGE_BASE, queryPortfolioKnowledge } from '../src/data/knowledgeBase';
import { LAB_EXHIBITS } from '../src/data/lab';
import { EXPERIENCE, PROFILE } from '../src/data/profile';
import { FLAGSHIP_PROJECTS, PROJECTS } from '../src/data/projects';
import { SKILL_DOMAINS } from '../src/data/skills';

describe('Portfolio data & verification integrity', () => {
  it('enforces exact verified personal profile, verified contact info, and verified updated resume PDF', () => {
    expect(PROFILE.fullName).toBe('HARISH SAI KRISHNAN S');
    expect(PROFILE.institution).toBe('Sri Sairam Engineering College');
    expect(PROFILE.department).toBe('Electronics and Instrumentation Engineering');
    expect(PROFILE.company).toBe('iSwiftPro Electronics');
    expect(PROFILE.hasVerifiedResume).toBe(true);
    expect(PROFILE.resumeFile).toBe('Harish_Sai_Krishnan_S_Resume_Updated.pdf');
    expect(PROFILE.verifiedEmail).toBe('harish.suresh9551@gmail.com');
    expect(PROFILE.verifiedPhone).toBe('+91 9500696913');
  });

  it('keeps exactly six verified flagship projects and marks Open JARVIS as In Development', () => {
    expect(FLAGSHIP_PROJECTS).toHaveLength(6);
    const jarvis = PROJECTS.find((p) => p.id === 'open-jarvis');
    expect(jarvis?.status).toBe('In Development');
  });

  it('excludes NanoCore completely from projects, skills, lab, assistant knowledge, and CLI', () => {
    const serialized = JSON.stringify({
      PROJECTS,
      SKILL_DOMAINS,
      LAB_EXHIBITS,
      PORTFOLIO_KNOWLEDGE_BASE,
      cli: runSafeTerminalCommand('projects'),
    }).toLowerCase();
    expect(serialized).not.toContain('nanocore');
    expect(queryPortfolioKnowledge('nmos quantum tunnelling').reply).toContain(
      'No verified portfolio entry matched',
    );
  });

  it('never leaks private repository URLs in public project entries', () => {
    const privateSlugs = ['min-shakthi', 'minsakthi-energy-dashboard', 'minsakthi-vercel-to-cloudflare', 'HARIFY'];
    for (const proj of PROJECTS) {
      if (!proj.publicRepoUrl) continue;
      for (const slug of privateSlugs) {
        expect(proj.publicRepoUrl.endsWith(`/${slug}`)).toBe(false);
      }
    }
  });

  it('includes verified HACKTRONICS, CODE2PLAY, RRR 2026, and SIH26172 records', () => {
    const titles = ACHIEVEMENTS.map((a) => a.title).join(' | ');
    expect(titles).toContain('HACKTRONICS');
    expect(titles).toContain('CODE2PLAY 2026');
    expect(titles).toContain('RED RECODE REBUILD 2026');
    expect(titles).toContain('SIH26172');
  });
});

describe('Ask Harish local verified knowledge index', () => {
  it('returns verified Min-Sakthi facts and flags sourceMode honestly', () => {
    const res = queryPortfolioKnowledge('Explain the Min-Sakthi project');
    expect(res.sourceMode).toBe('local-knowledge-index');
    expect(res.reply).toContain('iSwiftPro Electronics');
    expect(res.reply).toContain('MQTT');
  });

  it('returns verified email and phone for contact queries', () => {
    const res = queryPortfolioKnowledge('How can I contact Harish by email or phone?');
    expect(res.reply).toContain('harish.suresh9551@gmail.com');
    expect(res.reply).toContain('+91 9500696913');
  });

  it('handles unmatched queries gracefully without fabricating answers', () => {
    const res = queryPortfolioKnowledge('nonexistent unicorn submarine alpha999');
    expect(res.reply).toContain('No verified portfolio entry matched');
  });
});

describe('Developer CLI terminal sandbox', () => {
  it('handles all predefined navigation commands safely', () => {
    expect(runSafeTerminalCommand('help').lines.join('\n')).toContain('Available safe navigation commands');
    expect(runSafeTerminalCommand('about').action).toEqual({ navigate: '#about' });
    expect(runSafeTerminalCommand('projects').action).toEqual({ navigate: '#work' });
    expect(runSafeTerminalCommand('projects').lines.length).toBe(PROJECTS.length);
    const contactOut = runSafeTerminalCommand('contact');
    expect(contactOut.lines.join('\n')).toContain('harish.suresh9551@gmail.com');
    expect(contactOut.lines.join('\n')).toContain('+91 9500696913');
    expect(runSafeTerminalCommand('clear').action).toBe('clear');
    expect(runSafeTerminalCommand('exit').action).toBe('exit');
  });

  it('rejects arbitrary OS or shell commands cleanly', () => {
    const res = runSafeTerminalCommand('rm -rf / && whoami');
    expect(res.lines[0]).toContain('Command not recognized');
    expect(res.action).toBeUndefined();
  });
});

describe('Verified portrait & project assets', () => {
  it('preserves untouched original portrait alongside segmented WebP/PNG, 2.5D depth map, resume PDF, and project imagery', () => {
    const root = process.cwd();
    const apex = PROJECTS.find((p) => p.id === 'apex-nova');
    const robotics = PROJECTS.find((p) => p.id === 'autonomous-robotics');
    expect(apex?.image).toBeUndefined();
    expect(robotics?.image).toBe('assets/projects/turtlebot-gazebo-rviz.webp');
    expect(fs.existsSync(path.join(root, 'harish-original.png'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/assets/portraits/harish-portrait.webp'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/assets/portraits/harish-depth.png'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/assets/portraits/harish-og-preview.jpg'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/Harish_Sai_Krishnan_S_Resume_Updated.pdf'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/assets/projects/turtlebot-gazebo-rviz.webp'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/assets/projects/nexora-headset.webp'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/assets/projects/aerograsp-iso.webp'))).toBe(true);
    expect(EXPERIENCE[0].architectureStages.length).toBe(6);
  });
});
