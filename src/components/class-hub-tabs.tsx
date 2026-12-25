import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowLeft, ArrowRight, BookOpenText, Calculator, FileText, FlaskConical, Globe, HeartHandshake, Languages, Monitor, Package, Palette, type LucideIcon } from 'lucide-react';
import type { ClassHubData } from '@/lib/class-hubs';

const SMALL_WORDS = new Set(['of', 'and', 'the']);
const titleCase = (text: string) => text.toLowerCase().split(/\s+/).map((word, index) => index > 0 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

/** Address-safe name for a resource type: "SCHEMES OF WORK" becomes "schemes-of-work". */
export const classTabKey = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** "ICT Lesson Notes" under LESSON NOTES reads as just "ICT"; the open tab already names the resource type. */
export function subjectName(itemLabel: string, menuLabel: string) {
  const suffix = menuLabel.trim().toLowerCase();
  const label = itemLabel.trim();
  return label.toLowerCase().endsWith(suffix) && label.length > suffix.length ? label.slice(0, -suffix.length).trim() : label;
}

const SUBJECTS: Readonly<Record<string, { icon: LucideIcon; full?: string }>> = {
  ict: { icon: Monitor, full: 'Computer studies' },
  mtc: { icon: Calculator, full: 'Mathematics' },
  mathematics: { icon: Calculator },
  re: { icon: HeartHandshake, full: 'Religious Education' },
  science: { icon: FlaskConical },
  sst: { icon: Globe, full: 'Social Studies' },
  english: { icon: BookOpenText },
  kiswahili: { icon: Languages },
  art: { icon: Palette },
  packages: { icon: Package, full: 'Holiday work' },
};

type Props = {
  data: ClassHubData;
  /** The open resource type, as a classTabKey. Falls back to the first one. */
  tab?: string | undefined;
  onTabChange?: (tab: string) => void;
};

export function ClassHubTabs({ data, tab, onTabChange }: Props) {
  const quickLinks = data.menus.filter(menu => menu.href);
  const groups = data.menus.filter(menu => !menu.href).map(menu => ({
    key: classTabKey(menu.label),
    label: menu.label === 'MORE ITEMS' ? 'More' : titleCase(menu.label),
    menuLabel: menu.label,
    links: menu.items.flatMap(item => 'href' in item ? [item] : []),
  }));
  const [local, setLocal] = useState<string | undefined>(undefined);
  const wanted = onTabChange ? tab : local ?? tab;
  const active = groups.find(group => group.key === wanted)?.key ?? groups[0]?.key ?? '';
  const className = titleCase(data.heading.replace(/\s+CLASS$/i, ''));

  return <div className="class-tabs">
    <a className="class-tabs__back" href="/"><ArrowLeft size={16} aria-hidden="true" /> Library</a>
    <header className="class-tabs__head">
      <div>
        <h1>{className}</h1>
        <p>Choose what you need, then pick a subject.</p>
      </div>
      {quickLinks.length > 0 && <nav className="class-tabs__quick" aria-label={`${className} quick links`}>
        {quickLinks.map(menu => <a key={menu.label} href={menu.href}>
          {titleCase(menu.label)}
          {menu.featured && <span className="class-tabs__new">New</span>}
          <ArrowRight size={16} aria-hidden="true" />
        </a>)}
      </nav>}
    </header>
    <Tabs.Root value={active} onValueChange={value => { setLocal(value); onTabChange?.(value); }}>
      <Tabs.List className="class-tabs__list" aria-label="Resource type">
        {groups.map(group => <Tabs.Trigger key={group.key} value={group.key} className="class-tabs__tab">
          {group.label}<span className="class-tabs__tab-count" aria-hidden="true">{group.links.length}</span>
        </Tabs.Trigger>)}
      </Tabs.List>
      {groups.map(group => <Tabs.Content key={group.key} value={group.key} forceMount className="class-tabs__panel">
        <ul className="class-tabs__grid">
          {group.links.map(link => {
            const name = subjectName(link.label, group.menuLabel);
            const subject = SUBJECTS[name.toLowerCase()];
            const Icon = subject?.icon ?? FileText;
            const details = subject?.full;
            return <li key={link.href}>
              <a className="class-tabs__card" href={link.href} aria-label={link.label}>
                <span className="class-tabs__icon" aria-hidden="true"><Icon size={22} /></span>
                <span className="class-tabs__text">
                  <span className="class-tabs__name">{name}</span>
                  {details && <span className="class-tabs__details">{details}</span>}
                </span>
              </a>
            </li>;
          })}
        </ul>
      </Tabs.Content>)}
    </Tabs.Root>
  </div>;
}
