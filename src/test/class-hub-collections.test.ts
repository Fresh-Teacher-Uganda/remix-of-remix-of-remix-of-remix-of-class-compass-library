import { describe, expect, it, vi } from 'vitest';
import type { ResourceRecord } from '@/lib/resources';
import type { ClassHubData } from '@/lib/class-hubs';
import p6 from '@/data/class-hubs/p6.html.json';

vi.mock('@/lib/repository-catalog', () => ({ loadRepositoryDocuments: vi.fn() }));
import { loadRepositoryDocuments } from '@/lib/repository-catalog';
import { loadClassHubCollections } from '@/lib/class-hub-collections';
import { documentSlug } from '@/lib/document-metadata';

const exam: ResourceRecord = { title: 'Science', description: '', price: 0, pdfUrl: 'https://example.com/science.pdf' };
const holiday: ResourceRecord = { title: 'Term One', description: '', price: 0, pdfUrl: 'https://example.com/term-one.pdf' };

describe('Class collection cards', () => {
  it('shows every collection item with its existing document destination and source', async () => {
    vi.mocked(loadRepositoryDocuments).mockImplementation(async repo => repo === 'exams-p6' ? [exam] : [holiday]);
    const data = await loadClassHubCollections(p6 as ClassHubData);
    expect(data.menus[0]?.items).toEqual([{ label: 'Science', href: `/doc/${documentSlug(exam)}?source=more%2Fexams-p6` }]);
    expect(data.menus[1]?.items).toEqual([{ label: 'Term One', href: `/doc/${documentSlug(holiday)}?source=more%2Fpackages-p6` }]);
    expect(data.menus[0]?.href).toBeUndefined();
    expect(data.menus.slice(2)).toEqual(p6.menus.slice(2));
  });

  it('keeps empty collections visible without inventing cards', async () => {
    vi.mocked(loadRepositoryDocuments).mockResolvedValue([]);
    const data = await loadClassHubCollections(p6 as ClassHubData);
    expect(data.menus[0]?.items).toEqual([{ empty: 'No items available yet.' }]);
    expect(data.menus[1]?.items).toEqual([{ empty: 'No items available yet.' }]);
  });
});