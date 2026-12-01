export type NavigationPage = 'home' | 'about' | 'products' | 'services' | 'inventory' | 'faq' | 'desktops' | 'privacy' | 'terms';

// Path of each page relative to the locale root (/fr/ or /en/). Paths are shared
// by both languages so the language switcher always keeps the current page.
export const navigationPaths: Record<NavigationPage, string> = {
  home: '', about: 'about/', products: 'products/', services: 'services/', inventory: 'inventory/', faq: 'faq/',
  desktops: 'products/desktops/', privacy: 'privacy/', terms: 'terms/',
};

export const navigationCopy = {
  en: {
    main: 'Main navigation', language: 'Language', home: 'Home', about: 'About', products: 'Products', services: 'Services', inventory: 'Inventory', faq: 'FAQ', contact: 'Contact Us',
    productsOverview: 'All products', servicesOverview: 'All services',
    laptops: 'Business Laptops', workstations: 'Mobile Workstations', desktops: 'Desktop Computers', refurbished: 'Pre-owned & Refurbished', brands: 'Our Brands',
    purchasing: 'Bulk Purchasing', sales: 'Wholesale Sales', export: 'International Export', distribution: 'International Distribution', relationships: 'Supplier Relationships',
    location: 'Quebec, Canada',
  },
  fr: {
    main: 'Navigation principale', language: 'Langue', home: 'Accueil', about: 'À propos', products: 'Produits', services: 'Services', inventory: 'Inventaire', faq: 'FAQ', contact: 'Nous contacter',
    productsOverview: 'Tous les produits', servicesOverview: 'Tous les services',
    laptops: 'Portables professionnels', workstations: 'Stations de travail mobiles', desktops: 'Ordinateurs de bureau', refurbished: 'Usagés et remis à neuf', brands: 'Nos marques',
    purchasing: 'Achat en gros', sales: 'Vente en gros', export: 'Exportation internationale', distribution: 'Distribution internationale', relationships: 'Relations fournisseurs',
    location: 'Québec, Canada',
  },
};
