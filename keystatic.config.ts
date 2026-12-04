import { config, collection, singleton, fields } from '@keystatic/core';

const repo = import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO as `${string}/${string}` | undefined;

export default config({
  storage: repo ? { kind: 'github', repo } : { kind: 'local' },
  ui: {
    brand: { name: 'Nova & Co.' },
    navigation: { Shop: ['products', 'categories'], Site: ['settings', 'home', 'about'] },
  },
  collections: {
    products: collection({
      label: 'Products',
      slugField: 'name',
      path: 'src/content/products/*',
      format: { contentField: 'description' },
      columns: ['name', 'price', 'inStock'],
      schema: {
        name: fields.slug({ name: { label: 'Product name' } }),
        category: fields.relationship({ label: 'Category', collection: 'categories', validation: { isRequired: true } }),
        price: fields.number({ label: 'Price (ZMW)', description: 'Leave empty to show “Price on request”.', validation: { min: 0 } }),
        image: fields.image({
          label: 'Main photo',
          description: 'Shown in the shop. Square photos work best.',
          directory: 'public/images/products',
          publicPath: '/images/products/',
        }),
        gallery: fields.array(
          fields.image({ label: 'Photo', directory: 'public/images/products', publicPath: '/images/products/' }),
          { label: 'More photos', description: 'Other angles, colours or close-ups. Press Add for each one.', itemLabel: (p) => p.value?.filename ?? 'Photo' },
        ),
        summary: fields.text({ label: 'Short description', multiline: true }),
        optionLabel: fields.text({ label: 'Option name', description: 'For example Shade, Length or Colour. Leave empty if there are no options.' }),
        options: fields.array(fields.text({ label: 'Option' }), { label: 'Options', itemLabel: (p) => p.value }),
        inStock: fields.checkbox({ label: 'Available to order', defaultValue: true }),
        featured: fields.checkbox({ label: 'Show on the home page', defaultValue: false }),
        description: fields.markdoc({ label: 'Full description' }),
      },
    }),
    categories: collection({
      label: 'Categories',
      slugField: 'name',
      path: 'src/content/categories/*',
      schema: {
        name: fields.slug({ name: { label: 'Category name' } }),
        blurb: fields.text({ label: 'One-line description' }),
        order: fields.integer({ label: 'Position', defaultValue: 10 }),
      },
    }),
  },
  singletons: {
    settings: singleton({
      label: 'Store settings',
      path: 'src/content/settings',
      schema: {
        whatsapp: fields.text({ label: 'WhatsApp order number', description: 'Country code first, e.g. 260 followed by the number. No leading 0.' }),
        email: fields.text({ label: 'Email address' }),
        instagram: fields.url({ label: 'Instagram link' }),
        facebook: fields.url({ label: 'Facebook link' }),
        tiktok: fields.url({ label: 'TikTok link' }),
        deliveryAreas: fields.array(
          fields.object({
            name: fields.text({ label: 'Area' }),
            fee: fields.number({ label: 'Delivery fee (ZMW)', description: 'Leave empty to confirm on WhatsApp.' }),
          }),
          { label: 'Delivery areas', itemLabel: (p) => p.fields.name.value },
        ),
        promos: fields.array(fields.text({ label: 'Message' }), { label: 'Scrolling promo messages', description: 'Large moving band on the home page. Remove all to hide.', itemLabel: (p) => p.value }),
        announcement: fields.text({ label: 'Announcement bar', description: 'Leave empty to hide.' }),
      },
    }),
    home: singleton({
      label: 'Home page',
      path: 'src/content/home',
      schema: {
        headline: fields.text({ label: 'Headline' }),
        intro: fields.text({ label: 'Introduction', multiline: true }),
        sourcingHeading: fields.text({ label: 'Personal shopping heading' }),
        sourcingText: fields.text({ label: 'Personal shopping text', multiline: true }),
      },
    }),
    about: singleton({
      label: 'About page',
      path: 'src/content/about',
      schema: {
        company: fields.text({ label: 'Who we are', multiline: true }),
        model: fields.text({ label: 'How we operate', multiline: true }),
        services: fields.text({ label: 'What we do', multiline: true }),
        future: fields.text({ label: 'Where we are going', multiline: true }),
        mission: fields.text({ label: 'Mission', multiline: true }),
        vision: fields.text({ label: 'Vision', multiline: true }),
      },
    }),
  },
});
