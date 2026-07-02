/**
 * UNIDAD 2 - REQUISITO: Paradigma Orientado a Objetos (OOP)
 * Clase para el cálculo síncrono de edad equivalente de las mascotas.
 */
export class PetAgeCalculator {
  /**
   * REQUISITO: Función Síncrona
   * Calcula inmediatamente la edad equivalente de la mascota en años humanos
   * basándose en reglas veterinarias estándar de desarrollo.
   * 
   * @param type Tipo de mascota ('dogs' | 'cats' | 'small')
   * @param ageString Cadena de texto con la edad (ej: "2 años" o "6 meses")
   * @returns Edad equivalente en años humanos (número)
   */
  public static calculateHumanAge(type: 'dogs' | 'cats' | 'small', ageString: string): number {
    // 1. Extracción síncrona del valor numérico del string
    const cleanStr = ageString.toLowerCase().trim();
    let years = 0;
    
    const numberMatch = cleanStr.match(/(\d+)/);
    if (!numberMatch) return 0;
    
    const num = parseInt(numberMatch[0], 10);
    
    if (cleanStr.includes('mes') || cleanStr.includes('meses')) {
      // Convertir meses a fracción de año
      years = num / 12;
    } else {
      years = num;
    }

    // 2. Aplicación síncrona de reglas según tipo de animal
    let humanAge = 0;

    if (type === 'dogs') {
      // Perros: primer año son 15 años humanos, segundo son +9 (24), de ahí en adelante +5 por año
      if (years <= 1) {
        humanAge = years * 15;
      } else if (years <= 2) {
        humanAge = 15 + (years - 1) * 9;
      } else {
        humanAge = 24 + (years - 2) * 5;
      }
    } else if (type === 'cats') {
      // Gatos: primer año son 15 años humanos, segundo son +9 (24), de ahí en adelante +4 por año
      if (years <= 1) {
        humanAge = years * 15;
      } else if (years <= 2) {
        humanAge = 15 + (years - 1) * 9;
      } else {
        humanAge = 24 + (years - 2) * 4;
      }
    } else {
      // Otros animales pequeños: primer año son 16 años humanos, de ahí en adelante +6 por año
      if (years <= 1) {
        humanAge = years * 16;
      } else {
        humanAge = 16 + (years - 1) * 6;
      }
    }

    // Retornar redondeado a 1 decimal
    return Math.round(humanAge * 10) / 10;
  }
}

/**
 * MOCK DE MASCOTAS REMOTAS
 * Simulación de base de datos en el servidor
 */
const REMOTE_PETS_DATABASE = [
  {
    id: 'rocky',
    name: 'Rocky',
    type: 'dogs' as const,
    breed: 'Pastor Alemán',
    age: '4 años',
    size: 'Grande' as const,
    img: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?q=80&w=600&auto=format&fit=crop',
    desc: 'Inteligente, protector y leal. Sabe trucos de obediencia básica y es ideal para vigilar.'
  },
  {
    id: 'simbita',
    name: 'Simbita',
    type: 'cats' as const,
    breed: 'Persa Exótico',
    age: '2 años',
    size: 'Pequeño' as const,
    img: 'https://images.unsplash.com/photo-1618826411640-d6df44dd3f7a?q=80&w=600&auto=format&fit=crop',
    desc: 'Muy calmado y dormilón. Su actividad favorita es reposar en cojines acolchados.'
  },
  {
    id: 'coco',
    name: 'Coco',
    type: 'small' as const,
    breed: 'Loro Cabeza Amarilla',
    age: '5 años',
    size: 'Pequeño' as const,
    img: 'https://images.unsplash.com/photo-1522856283749-6e42b7e90436?q=80&w=600&auto=format&fit=crop',
    desc: 'Sociable, le encanta silbar y repetir palabras sencillas. Muy carismático.'
  },
  {
    id: 'daisy',
    name: 'Daisy',
    type: 'dogs' as const,
    breed: 'Beagle',
    age: '1 año',
    size: 'Mediano' as const,
    img: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?q=80&w=600&auto=format&fit=crop',
    desc: 'Curiosa por naturaleza, adora seguir rastros de olores. Sociable con otros perros.'
  },
  {
    id: 'oliver',
    name: 'Oliver',
    type: 'cats' as const,
    breed: 'Maine Coon',
    age: '3 años',
    size: 'Grande' as const,
    img: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?q=80&w=600&auto=format&fit=crop',
    desc: 'El gigante amable de los gatos. Cariñoso, robusto y con un pelaje magnífico.'
  }
];

/**
 * UNIDAD 2 - REQUISITO: Paradigma Orientado a Objetos (OOP)
 * Clase para cargar datos de manera asíncrona simulando una llamada de red.
 */
export class AsyncPetLoader {
  private static lastIndex = -1;

  /**
   * REQUISITO: Función Asíncrona
   * Simula una llamada remota usando fetch/promesas para descargar un nuevo registro de mascota.
   * Utiliza async/await y un retraso controlado para demostrar el estado de carga (spinner).
   * 
   * @returns Promesa que se resuelve con un objeto de Mascota
   */
  public static async fetchRandomPet(): Promise<typeof REMOTE_PETS_DATABASE[0]> {
    // 1. Simulación asíncrona de retraso de red (1.5 segundos)
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // 2. Selección del siguiente elemento para simular carga dinámica sin repetición inmediata
    let nextIndex = Math.floor(Math.random() * REMOTE_PETS_DATABASE.length);
    while (nextIndex === this.lastIndex && REMOTE_PETS_DATABASE.length > 1) {
      nextIndex = Math.floor(Math.random() * REMOTE_PETS_DATABASE.length);
    }
    this.lastIndex = nextIndex;

    // Retorna una copia del elemento cargado
    return { ...REMOTE_PETS_DATABASE[nextIndex] };
  }
}
