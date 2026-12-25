import type { ClassHubData } from './class-hubs';
import { loadRepositoryDocuments } from './repository-catalog';
import { documentSlug } from './document-metadata';
import { resourceTitle } from './resources';

/** Use the same visible, merged items as each existing collection page. */
export async function loadClassHubCollections(data: ClassHubData): Promise<ClassHubData> {
  const menus = await Promise.all(data.menus.map(async menu => {
    if (!menu.href?.startsWith('/more/')) return menu;
    const source = menu.href.slice(1);
    const items = await loadRepositoryDocuments(source.slice('more/'.length));
    const { href: _href, ...section } = menu;
    return {
      ...section,
      items: items.length ? items.map(item => ({
        label: resourceTitle(item),
        href: `/doc/${documentSlug(item)}?source=${encodeURIComponent(source)}`,
      })) : [{ empty: 'No items available yet.' }],
    };
  }));
  return { ...data, menus };
}