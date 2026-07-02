export type SectionType = 'main' | 'secondary' | 'additional';

export class SitemapNode {
  public id: string;
  public label: string;
  public url: string;
  public type: SectionType;
  public description: string;
  public children: SitemapNode[];

  constructor(id: string, label: string, url: string, type: SectionType, description: string, children: SitemapNode[] = []) {
    this.id = id;
    this.label = label;
    this.url = url;
    this.type = type;
    this.description = description;
    this.children = children;
  }

  /**
   * Add a child node
   */
  public addChild(node: SitemapNode): void {
    this.children.push(node);
  }

  /**
   * Search for nodes matching a query in label, description or ID (recursive)
   */
  public search(query: string): SitemapNode[] {
    const results: SitemapNode[] = [];
    const cleanQuery = query.toLowerCase().trim();

    if (!cleanQuery) return results;

    const matches = 
      this.label.toLowerCase().includes(cleanQuery) || 
      this.description.toLowerCase().includes(cleanQuery) ||
      this.id.toLowerCase().includes(cleanQuery);

    if (matches && this.id !== 'root') {
      results.push(this);
    }

    for (const child of this.children) {
      results.push(...child.search(query));
    }

    return results;
  }

  /**
   * Find a specific node by ID (recursive)
   */
  public findNode(id: string): SitemapNode | null {
    if (this.id === id) return this;
    for (const child of this.children) {
      const found = child.findNode(id);
      if (found) return found;
    }
    return null;
  }

  /**
   * Get path of IDs from root to this node
   */
  public getPath(id: string, currentPath: string[] = []): string[] | null {
    const nextPath = [...currentPath, this.label];
    if (this.id === id) return nextPath;

    for (const child of this.children) {
      const path = child.getPath(id, nextPath);
      if (path) return path;
    }
    return null;
  }

  /**
   * Flatten tree to list all nodes of a specific type
   */
  public getNodesByType(type: SectionType): SitemapNode[] {
    const list: SitemapNode[] = [];
    if (this.type === type && this.id !== 'root') {
      list.push(this);
    }
    for (const child of this.children) {
      list.push(...child.getNodesByType(type));
    }
    return list;
  }
}

export class Sitemap {
  public root: SitemapNode;

  constructor() {
    this.root = new SitemapNode('root', 'Inicio', '/', 'main', 'Raíz del sitio');
    this.buildDefaultSitemap();
  }

  private buildDefaultSitemap(): void {
    // 1. Main Sections
    const home = new SitemapNode('home', 'Inicio', '/home', 'main', 'Página de inicio con resumen de mascotas y destacados');
    const adopt = new SitemapNode('adopt', 'Adoptar', '/adopt', 'main', 'Encuentra a tu nuevo mejor amigo. Perros, gatos y más.');
    const shop = new SitemapNode('shop', 'Tienda', '/shop', 'main', 'Alimentos, accesorios y juguetes premium para tu mascota.');
    const services = new SitemapNode('services', 'Servicios', '/services', 'main', 'Cuidado profesional para tu mascota: veterinaria, peluquería y entrenamiento.');
    const blog = new SitemapNode('blog', 'Blog de Cuidado', '/blog', 'main', 'Consejos, guías de nutrición y hermosas historias de éxito.');

    this.root.addChild(home);
    this.root.addChild(adopt);
    this.root.addChild(shop);
    this.root.addChild(services);
    this.root.addChild(blog);

    // 2. Secondary Sections
    // Under Adopt
    adopt.addChild(new SitemapNode('adopt-dogs', 'Perros en Adopción', '/adopt?type=dogs', 'secondary', 'Perros de todas las edades y razas buscando un hogar.'));
    adopt.addChild(new SitemapNode('adopt-cats', 'Gatos en Adopción', '/adopt?type=cats', 'secondary', 'Gatitos juguetones y felinos cariñosos listos para adoptar.'));
    adopt.addChild(new SitemapNode('adopt-small', 'Otros Animales', '/adopt?type=small', 'secondary', 'Conejos, aves y pequeños mamíferos esperando por ti.'));

    // Under Shop
    shop.addChild(new SitemapNode('shop-food', 'Alimentos de Calidad', '/shop?cat=food', 'secondary', 'Alimentos secos, húmedos y dietas especiales para mascotas.'));
    shop.addChild(new SitemapNode('shop-toys', 'Juguetes Interactivos', '/shop?cat=toys', 'secondary', 'Pelotas, rascadores y juguetes para estimular a tu mascota.'));
    shop.addChild(new SitemapNode('shop-accessories', 'Accesorios y Camas', '/shop?cat=acc', 'secondary', 'Correas, collares, transportadoras y camas ortopédicas.'));

    // Under Services
    services.addChild(new SitemapNode('services-vet', 'Clínica Veterinaria', '/services?srv=vet', 'secondary', 'Consultas, vacunas, desparasitación y cirugías preventivas.'));
    services.addChild(new SitemapNode('services-grooming', 'Estética Canina y Felina', '/services?srv=grooming', 'secondary', 'Baños terapéuticos, corte de pelo profesional y cuidado de uñas.'));
    services.addChild(new SitemapNode('services-training', 'Adiestramiento', '/services?srv=training', 'secondary', 'Clases de obediencia, socialización y modificación de conducta.'));

    // Under Blog
    blog.addChild(new SitemapNode('blog-tips', 'Consejos de Salud', '/blog?tag=health', 'secondary', 'Guías preventivas e información veterinaria práctica.'));
    blog.addChild(new SitemapNode('blog-nutrition', 'Nutrición Pet', '/blog?tag=nutrition', 'secondary', 'Aprende a elegir la mejor alimentación para tu compañero.'));
    blog.addChild(new SitemapNode('blog-stories', 'Casos de Éxito', '/blog?tag=stories', 'secondary', 'Historias inspiradoras de mascotas adoptadas y sus familias.'));

    // 3. Additional Elements (Required by prompt: registrar, buzón, inicio de sesión, ayuda, contáctanos, mapa del sitio, recuperación de contraseña, chat)
    const register = new SitemapNode('register', 'Registrar', '/register', 'additional', 'Crea una cuenta para realizar adopciones y compras.');
    const inbox = new SitemapNode('inbox', 'Buzón de Mensajes', '/inbox', 'additional', 'Mensajes, notificaciones de adopción y avisos del veterinario.');
    const login = new SitemapNode('login', 'Iniciar Sesión', '/login', 'additional', 'Accede a tu cuenta de PetConnect.');
    const help = new SitemapNode('help', 'Centro de Ayuda', '/help', 'additional', 'Preguntas frecuentes sobre adopciones, envíos y cuidados.');
    const contact = new SitemapNode('contact', 'Contáctanos', '/contact', 'additional', 'Información de sucursales, teléfonos y formulario de contacto.');
    const sitemapNode = new SitemapNode('sitemap', 'Mapa del Sitio', '/sitemap', 'additional', 'Organigrama visual de todas las secciones del portal.');
    const recovery = new SitemapNode('recovery', 'Recuperación de Contraseña', '/recovery', 'additional', 'Recupera el acceso a tu cuenta si olvidaste tus credenciales.');
    const chat = new SitemapNode('chat', 'Chat de Soporte', '/chat', 'additional', 'Conversa en tiempo real con un asesor de servicio al cliente.');
    const unidad2 = new SitemapNode('unidad2', 'Unidad 2', '/unidad2', 'additional', 'Demostración de eventos del mouse, funciones síncronas/asíncronas, transiciones y animaciones.');

    this.root.addChild(register);
    this.root.addChild(inbox);
    this.root.addChild(login);
    this.root.addChild(help);
    this.root.addChild(contact);
    this.root.addChild(sitemapNode);
    this.root.addChild(recovery);
    this.root.addChild(chat);
    this.root.addChild(unidad2);
  }

  /**
   * Search across the entire sitemap
   */
  public searchSite(query: string): SitemapNode[] {
    return this.root.search(query);
  }

  /**
   * Returns a flattened array of all nodes (excluding root)
   */
  public getAllNodes(): SitemapNode[] {
    const list: SitemapNode[] = [];
    const traverse = (node: SitemapNode) => {
      if (node.id !== 'root') list.push(node);
      for (const child of node.children) {
        traverse(child);
      }
    };
    traverse(this.root);
    return list;
  }
}
