import { createReader } from '@keystatic/core/reader';
import Markdoc from '@markdoc/markdoc';
import config from '../../keystatic.config';

const reader = createReader(process.cwd(), config);

export async function getSettings() {
  const s = await reader.singletons.settings.readOrThrow();
  return { ...s, whatsapp: s.whatsapp.replace(/\D/g, '') };
}
export const getHome = () => reader.singletons.home.readOrThrow();
export const getAbout = () => reader.singletons.about.readOrThrow();

export async function getCategories() {
  const all = await reader.collections.categories.all();
  return all
    .map(({ slug, entry }) => ({ slug, name: entry.name, blurb: entry.blurb, order: entry.order ?? 10 }))
    .sort((a, b) => a.order - b.order);
}

export async function getProducts() {
  const all = await reader.collections.products.all();
  return all
    .map(({ slug, entry }) => ({
      slug,
      name: entry.name,
      category: entry.category,
      price: entry.price,
      image: entry.image,
      gallery: entry.gallery.filter((src): src is string => Boolean(src)),
      summary: entry.summary,
      optionLabel: entry.optionLabel,
      options: entry.options.filter(Boolean),
      inStock: entry.inStock,
      featured: entry.featured,
      description: entry.description,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
export type Product = Awaited<ReturnType<typeof getProducts>>[number];

export async function renderDescription(product: Product) {
  const { node } = await product.description();
  return Markdoc.renderers.html(Markdoc.transform(node));
}
