import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ClassHubTabs, subjectName } from '@/components/class-hub-tabs';
import type { ClassHubData } from '@/lib/class-hubs';
import p6 from '@/data/class-hubs/p6.html.json';

const hub = p6 as ClassHubData;
afterEach(cleanup);

describe('Tabbed class page', () => {
  it('keeps every destination of the dropdown version', () => {
    const { container } = render(<ClassHubTabs data={hub} />);
    const expected = hub.menus.flatMap(menu => menu.href ? [menu.href] : menu.items.flatMap(item => 'href' in item ? [item.href] : []));
    const shown = Array.from(container.querySelectorAll('a[href]'), link => link.getAttribute('href'));
    expect(shown).toEqual(expect.arrayContaining(expected));
  });

  it('shows the subjects of the chosen resource type without the repeated suffix', () => {
    render(<ClassHubTabs data={hub} />);
    expect(screen.getByRole('tab', { name: /Lesson Notes/ })).toHaveAttribute('aria-selected', 'true');
    fireEvent.mouseDown(screen.getByRole('tab', { name: /Past Papers/ }), { button: 0 });
    const panel = screen.getByRole('tabpanel', { name: /Past Papers/ });
    expect(within(panel).getByRole('link', { name: 'Kiswahili Past Papers' })).toHaveTextContent(/^Kiswahili$/);
    expect(within(panel).getAllByRole('link')).toHaveLength(8);
  });

  it('names a subject by trimming the resource type', () => {
    expect(subjectName('ICT Lesson Notes', 'LESSON NOTES')).toBe('ICT');
    expect(subjectName('Science Schemes of Work', 'SCHEMES OF WORK')).toBe('Science');
    expect(subjectName('Mixed P6 Documents', 'MORE ITEMS')).toBe('Mixed P6 Documents');
  });
});
