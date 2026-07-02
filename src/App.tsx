import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// OOP Logic Imports
import { Sitemap } from './oop/Sitemap';
import { 
  FormValidator, RequiredRule, EmailRule, PasswordStrengthRule, MatchRule, CaptchaRule, MinLengthRule,
  MockBackendService, CaptchaGenerator
} from './oop/Validators';
import type { CaptchaData } from './oop/Validators';
import { SessionManager } from './oop/SessionManager';
import type { UserProfile } from './oop/SessionManager';
import { SearchEngine } from './oop/SearchEngine';
import type { SearchResult } from './oop/SearchEngine';
import { ChatManager } from './oop/ChatManager';
import type { ChatMessage } from './oop/ChatManager';
import { InboxManager } from './oop/InboxManager';
import type { InboxMessage } from './oop/InboxManager';
import { PetAgeCalculator, AsyncPetLoader } from './oop/Unidad2Logic';

// Mock Data
interface Pet {
  id: string;
  name: string;
  type: 'dogs' | 'cats' | 'small';
  breed: string;
  age: string;
  size: 'Pequeño' | 'Mediano' | 'Grande';
  img: string;
  desc: string;
}

interface Product {
  id: string;
  name: string;
  category: 'food' | 'toys' | 'accessories';
  price: number;
  img: string;
  desc: string;
}

const MOCK_PETS: Pet[] = [
  { id: 'toby', name: 'Toby', type: 'dogs', breed: 'Golden Retriever', age: '2 años', size: 'Grande', img: 'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=600&auto=format&fit=crop', desc: 'Juguetón, cariñoso y excelente con niños. Busca una familia activa.' },
  { id: 'luna', name: 'Luna', type: 'cats', breed: 'Siamesa', age: '1 año', size: 'Pequeño', img: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=600&auto=format&fit=crop', desc: 'Una gatita muy dulce e independiente. Le encantan los mimos y dormir al sol.' },
  { id: 'bella', name: 'Bella', type: 'dogs', breed: 'Bulldog Francés', age: '3 años', size: 'Pequeño', img: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=600&auto=format&fit=crop', desc: 'Tranquila, sociable y le encanta pasear. Ideal para departamentos.' },
  { id: 'milo', name: 'Milo', type: 'cats', breed: 'Mestizo atigrado', age: '8 meses', size: 'Pequeño', img: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?q=80&w=600&auto=format&fit=crop', desc: 'Gatito rescatado hiperactivo. Adora jugar con pelotitas de lana.' },
  { id: 'snowy', name: 'Snowy', type: 'small', breed: 'Conejo de Angora', age: '6 meses', size: 'Pequeño', img: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?q=80&w=600&auto=format&fit=crop', desc: 'Muy dócil y esponjoso. Requiere cuidados especiales en su pelaje.' },
  { id: 'pip', name: 'Pip', type: 'small', breed: 'Canario doméstico', age: '1 año', size: 'Pequeño', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=600&auto=format&fit=crop', desc: 'Canta hermoso por las mañanas. Muy activo y alegre.' }
];

const MOCK_PRODUCTS: Product[] = [
  { id: 'food-dog', name: 'Alimento Súper Dog Premium 15kg', category: 'food', price: 650, img: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?q=80&w=600&auto=format&fit=crop', desc: 'Fórmula completa para perros adultos con omega 3 y prebióticos.' },
  { id: 'toy-cat', name: 'Rascador Multicapa Cat Castle', category: 'toys', price: 899, img: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?q=80&w=600&auto=format&fit=crop', desc: 'Incluye juguetes colgantes, túneles y postes de yute natural.' },
  { id: 'collar-dog', name: 'Arnés Acolchado Ergonómico', category: 'accessories', price: 320, img: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?q=80&w=600&auto=format&fit=crop', desc: 'Diseño antitirones con costuras reflectantes para paseos nocturnos.' },
  { id: 'food-cat', name: 'Alimento Felino Fit de Salmón 3kg', category: 'food', price: 299, img: 'https://images.unsplash.com/photo-1608454509000-193f77ab0a6c?q=80&w=600&auto=format&fit=crop', desc: 'Fórmula control de peso para gatos de interiores.' }
];

// Console logger helpers
interface LogEntry {
  id: string;
  time: string;
  type: 'info' | 'error' | 'success' | 'warn';
  message: string;
}

function App() {
  // Navigation & Router state
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [previousTab, setPreviousTab] = useState<string>('home');
  
  // Search query & results
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  
  // Slide-out drawers
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false);

  // App models & instances (stored as references/state)
  const sitemapRef = useRef<Sitemap>(new Sitemap());
  const searchEngineRef = useRef<SearchEngine>(new SearchEngine(sitemapRef.current));
  const chatManagerRef = useRef<ChatManager>(new ChatManager());
  const sessionManager = SessionManager.getInstance();
  const inboxManager = InboxManager.getInstance();

  // Reactive states linked to OOP Managers
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(sessionManager.getCurrentUser());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(chatManagerRef.current.getMessages());
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>(inboxManager.getMessages());
  const [unreadInboxCount, setUnreadInboxCount] = useState<number>(inboxManager.getUnreadCount());
  
  // Validation Logs State (Live Interactive Console)
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 'init', time: new Date().toLocaleTimeString(), type: 'info', message: 'Sistema de validación PetConnect iniciado.' },
    { id: 'index', time: new Date().toLocaleTimeString(), type: 'info', message: 'Motor de búsqueda cargado con índice de secciones.' }
  ]);

  // Captcha Storage
  const [captchaData, setCaptchaData] = useState<CaptchaData>(CaptchaGenerator.generateMathCaptcha());
  const [captchaType, setCaptchaType] = useState<'math' | 'text'>('math');
  const [captchaInput, setCaptchaInput] = useState<string>('');

  // Forms inputs state
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [registerErrors, setRegisterErrors] = useState<Record<string, string>>({});
  const [isRegisterLoading, setIsRegisterLoading] = useState<boolean>(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [isLoginLoading, setIsLoginLoading] = useState<boolean>(false);

  const [recoveryEmail, setRecoveryEmail] = useState<string>('');
  const [recoveryErrors, setRecoveryErrors] = useState<Record<string, string>>({});
  const [recoverySuccess, setRecoverySuccess] = useState<string>('');
  const [isRecoveryLoading, setIsRecoveryLoading] = useState<boolean>(false);

  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [contactSuccess, setContactSuccess] = useState<string>('');

  const [adoptionForm, setAdoptionForm] = useState({ adopterName: '', adopterEmail: '', adopterPhone: '', houseType: 'house', reason: '' });
  const [adoptionErrors, setAdoptionErrors] = useState<Record<string, string>>({});
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);

  // ==========================================
  // UNIDAD 2 - REQUISITOS DE ESTADO E INTERACCIÓN
  // ==========================================
  const [u2Pets, setU2Pets] = useState<Pet[]>(MOCK_PETS.slice(0, 3));
  const [u2SelectedPet, setU2SelectedPet] = useState<Pet | null>(null);
  const [u2EquivalentAge, setU2EquivalentAge] = useState<number | null>(null);
  const [u2IsLoading, setU2IsLoading] = useState<boolean>(false);
  const [u2FavoritePets, setU2FavoritePets] = useState<Set<string>>(new Set());
  const [u2DeletingPetId, setU2DeletingPetId] = useState<string | null>(null);
  const [u2FloatingHeartPetId, setU2FloatingHeartPetId] = useState<string | null>(null);
  const [u2MouseLogs, setU2MouseLogs] = useState<string[]>(['Esperando eventos del mouse...']);

  const logMouseEvent = (event: string, petName: string) => {
    const time = new Date().toLocaleTimeString();
    setU2MouseLogs(prev => [`[${time}] Evento: ${event} sobre ${petName}`, ...prev].slice(0, 10));
  };

  // REQUISITO: Función Síncrona
  const handleU2PetClick = (pet: Pet) => {
    setU2SelectedPet(pet);
    logMouseEvent('click (seleccionar)', pet.name);
    
    // Llamada síncrona a la clase OOP
    const humanAge = PetAgeCalculator.calculateHumanAge(pet.type, pet.age);
    setU2EquivalentAge(humanAge);
    addLog('info', `Cálculo Síncrono: ${pet.name} (${pet.age}) equivale a ${humanAge} años humanos.`);
  };

  // REQUISITO: Función Asíncrona (simulación con async/await)
  const handleLoadRemotePet = async () => {
    setU2IsLoading(true);
    addLog('info', 'Iniciando carga asíncrona de mascota remota...');
    
    try {
      // Llamada asíncrona a la clase OOP
      const remotePet = await AsyncPetLoader.fetchRandomPet();
      
      const newPet: Pet = {
        ...remotePet,
        id: `remote-${Date.now()}-${remotePet.id}`
      };
      
      setU2Pets(prev => [...prev, newPet]);
      addLog('success', `Carga Asíncrona EXITOSA: Mascota "${newPet.name}" cargada del servidor.`);
    } catch (error) {
      addLog('error', 'Error en la carga asíncrona de mascota.');
    } finally {
      setU2IsLoading(false);
    }
  };

  // REQUISITO: Animación al marcar favorito (dblclick)
  const handleU2PetDblClick = (pet: Pet) => {
    logMouseEvent('dblclick (favorito)', pet.name);
    
    setU2FloatingHeartPetId(pet.id);
    setTimeout(() => setU2FloatingHeartPetId(null), 800);
    
    setU2FavoritePets(prev => {
      const next = new Set(prev);
      if (next.has(pet.id)) {
        next.delete(pet.id);
        addLog('info', `Mascota "${pet.name}" removida de favoritos.`);
      } else {
        next.add(pet.id);
        addLog('success', `Mascota "${pet.name}" marcada como favorita. ¡Animación cardíaca ejecutada!`);
      }
      return next;
    });
  };

  // REQUISITO: Animación al agregar
  const handleAddCustomPet = () => {
    const names = ['Max', 'Rocky', 'Coco', 'Sasha', 'Thor', 'Mia'];
    const breeds = ['Chihuahua', 'Persa', 'Pastor Belga', 'Siames', 'Pug'];
    const sizes = ['Pequeño', 'Mediano', 'Grande'] as const;
    const types = ['dogs', 'cats', 'small'] as const;
    
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomBreed = breeds[Math.floor(Math.random() * breeds.length)];
    const randomSize = sizes[Math.floor(Math.random() * sizes.length)];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const randomAgeNum = Math.floor(Math.random() * 5) + 1;
    const randomAge = randomAgeNum === 1 ? '1 año' : `${randomAgeNum} años`;
    
    const newPet: Pet = {
      id: `custom-${Date.now()}`,
      name: randomName,
      type: randomType,
      breed: randomBreed,
      age: randomAge,
      size: randomSize,
      img: randomType === 'dogs' 
        ? 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=600&auto=format&fit=crop' 
        : 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?q=80&w=600&auto=format&fit=crop',
      desc: 'Mascota registrada localmente para la demostración de la Unidad 2.'
    };
    
    setU2Pets(prev => [...prev, newPet]);
    addLog('success', `Mascota "${newPet.name}" agregada con animación de entrada.`);
  };

  // REQUISITO: Animación al eliminar
  const handleDeletePet = (petId: string, petName: string) => {
    setU2DeletingPetId(petId);
    addLog('warn', `Iniciando animación de salida para eliminar a "${petName}"...`);
    
    setTimeout(() => {
      setU2Pets(prev => prev.filter(p => p.id !== petId));
      if (u2SelectedPet?.id === petId) {
        setU2SelectedPet(null);
        setU2EquivalentAge(null);
      }
      setU2DeletingPetId(null);
      addLog('error', `Mascota "${petName}" eliminada del estado.`);
    }, 400);
  };

  // Chat message typing input
  const [chatInputText, setChatInputText] = useState<string>('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Sync with OOP managers on mount / updates
  useEffect(() => {
    // Session listener
    const unsubscribeSession = sessionManager.subscribe((user) => {
      setCurrentUser(user);
    });

    // Chat listener
    const unsubscribeChat = chatManagerRef.current.subscribe((msgs) => {
      setChatMessages(msgs);
      setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    });

    // Inbox listener
    const unsubscribeInbox = inboxManager.subscribe((msgs) => {
      setInboxMessages(msgs);
      setUnreadInboxCount(inboxManager.getUnreadCount());
    });

    return () => {
      unsubscribeSession();
      unsubscribeChat();
      unsubscribeInbox();
    };
  }, []);

  // Helper to add custom validation log entries to console
  const addLog = (type: 'info' | 'error' | 'success' | 'warn', message: string) => {
    const newEntry: LogEntry = {
      id: Math.random().toString(),
      time: new Date().toLocaleTimeString(),
      type,
      message
    };
    setLogs(prev => [newEntry, ...prev].slice(0, 50)); // limit 50 entries
  };

  // Trigger regeneration of captcha
  const reloadCaptcha = (type = captchaType) => {
    const newCaptcha = type === 'math' 
      ? CaptchaGenerator.generateMathCaptcha() 
      : CaptchaGenerator.generateTextCaptcha();
    setCaptchaData(newCaptcha);
    setCaptchaInput('');
    addLog('info', `Nuevo CAPTCHA generado (${type === 'math' ? 'Matemático' : 'Texto'}). Pregunta: "${newCaptcha.question}"`);
  };

  // Switch captcha type
  const toggleCaptchaType = () => {
    const nextType = captchaType === 'math' ? 'text' : 'math';
    setCaptchaType(nextType);
    reloadCaptcha(nextType);
  };

  // Nav routing helper
  const navigateTo = (tabId: string) => {
    // If navigating to invalid ID or 'error', go to error page
    const sitemap = sitemapRef.current;
    const node = sitemap.root.findNode(tabId);
    
    setPreviousTab(currentTab);
    
    if (tabId === 'error') {
      setCurrentTab('error');
      addLog('warn', 'Estado de página de error cargado. Error simulado 404/500.');
      return;
    }

    if (node) {
      setCurrentTab(tabId);
      addLog('info', `Navegación: cargada sección "${node.label}" (ID: ${node.id})`);
    } else {
      // Direct tab paths not indexed or error
      if (['home', 'adopt', 'shop', 'services', 'blog', 'register', 'login', 'help', 'contact', 'sitemap', 'recovery'].includes(tabId)) {
        setCurrentTab(tabId);
        addLog('info', `Navegación: cargada vista "${tabId}"`);
      } else {
        setCurrentTab('error');
        addLog('error', `Error 404: Se intentó ingresar a la sección no existente "${tabId}"`);
      }
    }
    
    // Close panels
    setIsSearchOpen(false);
  };

  // Handle live search
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim()) {
      const results = searchEngineRef.current.search(query);
      setSearchResults(results);
      setIsSearchOpen(true);
      addLog('info', `Búsqueda del sitio: "${query}" - Encontrados ${results.length} resultados.`);
    } else {
      setSearchResults([]);
      setIsSearchOpen(false);
    }
  };

  // 1. Submit Registration Form
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterErrors({});
    
    addLog('info', 'Frontend: Iniciando validación de registro...');
    
    // OOP Validation Instantiation
    const validator = new FormValidator()
      .addRule('name', new RequiredRule('El nombre es obligatorio'))
      .addRule('name', new MinLengthRule(3, 'El nombre debe tener al menos 3 caracteres'))
      .addRule('email', new RequiredRule('El correo electrónico es obligatorio'))
      .addRule('email', new EmailRule('Formato de correo incorrecto'))
      .addRule('password', new RequiredRule('La contraseña es obligatoria'))
      .addRule('password', new PasswordStrengthRule())
      .addRule('confirmPassword', new RequiredRule('Debe confirmar la contraseña'))
      .addRule('confirmPassword', new MatchRule('password', 'Contraseña', 'Las contraseñas no coinciden'))
      .addRule('captcha', new CaptchaRule(captchaData.answer, 'El código CAPTCHA de verificación humana no coincide'));

    const formData = { ...registerForm, captcha: captchaInput };
    const validationErrors = validator.validate(formData);

    if (Object.keys(validationErrors).length > 0) {
      setRegisterErrors(validationErrors);
      addLog('error', `Validación del Frontend FALLIDA: ${Object.keys(validationErrors).length} errores detectados. Verificaciones de datos incorrectas.`);
      reloadCaptcha();
      return;
    }

    addLog('success', 'Validación del Frontend EXITOSA. Enviando datos para validación del Backend...');
    setIsRegisterLoading(true);

    try {
      // Backend Simulation using OOP service
      const response = await MockBackendService.registerUser(registerForm);
      setIsRegisterLoading(false);

      if (!response.success) {
        setRegisterErrors(response.errors);
        addLog('error', `Validación del Backend FALLIDA (Código ${response.statusCode}): ${JSON.stringify(response.errors)}`);
        reloadCaptcha();
      } else {
        addLog('success', `Validación del Backend EXITOSA (Código ${response.statusCode}): Usuario creado con ID ${response.data.userId}`);
        
        // Log in user on success
        sessionManager.createSession(registerForm.name, registerForm.email);
        inboxManager.addMessage(
          'Sistema PetConnect',
          '¡Bienvenido a PetConnect!',
          `Hola ${registerForm.name}. Gracias por registrarte. Has completado con éxito las validaciones del frontend, backend y verificación humana (CAPTCHA). Ya puedes tramitar adopciones y hacer compras.`
        );
        
        setRegisterForm({ name: '', email: '', password: '', confirmPassword: '' });
        setCaptchaInput('');
        navigateTo('home');
      }
    } catch (err) {
      setIsRegisterLoading(false);
      addLog('error', 'Error crítico simulado en conexión backend (500).');
      navigateTo('error');
    }
  };

  // 2. Submit Login Form
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErrors({});
    
    addLog('info', 'Frontend: Validando formulario de inicio de sesión...');

    const validator = new FormValidator()
      .addRule('email', new RequiredRule('El correo es obligatorio'))
      .addRule('email', new EmailRule('Ingresa un correo válido'))
      .addRule('password', new RequiredRule('La contraseña es obligatoria'));

    const validationErrors = validator.validate(loginForm);

    if (Object.keys(validationErrors).length > 0) {
      setLoginErrors(validationErrors);
      addLog('error', `Inicio de sesión del Frontend FALLIDO: ${Object.keys(validationErrors).length} campos incorrectos.`);
      return;
    }

    addLog('info', 'Inicio de sesión del Frontend EXITOSO. Validando credenciales en el servidor...');
    setIsLoginLoading(true);

    const response = await MockBackendService.loginUser(loginForm);
    setIsLoginLoading(false);

    if (!response.success) {
      setLoginErrors(response.errors);
      addLog('error', `Inicio de sesión del Backend FALLIDO (Código ${response.statusCode}): ${response.errors.global || response.errors.password || response.errors.email}`);
    } else {
      addLog('success', `Inicio de sesión del Backend EXITOSO: Sesión autorizada para ${response.data.email}`);
      sessionManager.createSession(response.data.name, response.data.email, response.data.email === 'admin@petconnect.com');
      setLoginForm({ email: '', password: '' });
      navigateTo('home');
    }
  };

  // 3. Submit Password Recovery
  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryErrors({});
    setRecoverySuccess('');

    addLog('info', `Solicitando recuperación de contraseña para: ${recoveryEmail}`);
    
    const validator = new FormValidator()
      .addRule('email', new RequiredRule('El correo es requerido'))
      .addRule('email', new EmailRule('Correo inválido'));

    const errors = validator.validate({ email: recoveryEmail });

    if (Object.keys(errors).length > 0) {
      setRecoveryErrors(errors);
      addLog('error', 'Frontend: Error en campo de recuperación.');
      return;
    }

    setIsRecoveryLoading(true);
    const response = await MockBackendService.recoverPassword(recoveryEmail);
    setIsRecoveryLoading(false);

    if (!response.success) {
      setRecoveryErrors(response.errors);
      addLog('error', `Recuperación del Backend FALLIDA: ${response.errors.email}`);
    } else {
      setRecoverySuccess(response.data.message);
      addLog('success', `Recuperación del Backend EXITOSA: Enlace enviado satisfactoriamente.`);
      setRecoveryEmail('');
    }
  };

  // 4. Submit Contact Form
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactErrors({});
    setContactSuccess('');

    addLog('info', 'Procesando mensaje de contacto...');

    const validator = new FormValidator()
      .addRule('name', new RequiredRule('El nombre es requerido'))
      .addRule('email', new RequiredRule('El correo es requerido'))
      .addRule('email', new EmailRule('Correo inválido'))
      .addRule('message', new RequiredRule('El mensaje no puede estar vacío'))
      .addRule('message', new MinLengthRule(10, 'El mensaje debe detallar tu consulta (mín. 10 caracteres)'));

    const errors = validator.validate(contactForm);

    if (Object.keys(errors).length > 0) {
      setContactErrors(errors);
      addLog('error', 'Validación del formulario de contacto fallida.');
      return;
    }

    addLog('success', 'Formulario de contacto validado con éxito. Enviando mensaje.');
    setContactSuccess('¡Gracias! Tu mensaje ha sido recibido. Te responderemos a la brevedad.');
    setContactForm({ name: '', email: '', message: '' });
  };

  // 5. Submit Adoption Application Form
  const handleAdoptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdoptionErrors({});

    if (!selectedPet) return;

    addLog('info', `Procesando solicitud de adopción para la mascota: ${selectedPet.name}`);

    // Human CAPTCHA checks included in adoption workflow
    const validator = new FormValidator()
      .addRule('adopterName', new RequiredRule('Tu nombre completo es necesario'))
      .addRule('adopterName', new MinLengthRule(5, 'Por favor, ingresa tu nombre completo'))
      .addRule('adopterEmail', new RequiredRule('El correo es obligatorio'))
      .addRule('adopterEmail', new EmailRule('Correo inválido'))
      .addRule('adopterPhone', new RequiredRule('El teléfono es obligatorio'))
      .addRule('reason', new RequiredRule('Debes describir tus motivos'))
      .addRule('reason', new MinLengthRule(20, 'Por favor detalla más los motivos de adopción (mín. 20 caracteres)'))
      .addRule('captcha', new CaptchaRule(captchaData.answer, 'Respuesta al CAPTCHA humana incorrecta. Inténtalo de nuevo.'));

    const errors = validator.validate({ ...adoptionForm, captcha: captchaInput });

    if (Object.keys(errors).length > 0) {
      setAdoptionErrors(errors);
      addLog('error', 'Trámite de Adopción FALLIDO: Fallas en campos de datos o verificación humana CAPTCHA.');
      reloadCaptcha();
      return;
    }

    addLog('success', `Trámite de Adopción APROBADO: Solicitud por ${selectedPet.name} procesada correctamente.`);
    
    // Add inbox message
    inboxManager.addMessage(
      'Sistema Adopciones',
      `¡Solicitud Procesada! - ${selectedPet.name}`,
      `Estimado ${adoptionForm.adopterName}, tu solicitud de adopción para ${selectedPet.name} ha aprobado todas las validaciones de datos (frontend, captcha) y se ha enviado a nuestro sistema backend. En breve te contactaremos al ${adoptionForm.adopterPhone}.`
    );

    alert(`¡Solicitud enviada! Se ha registrado el trámite por ${selectedPet.name}.`);
    
    // Reset adoption workflow
    setAdoptionForm({ adopterName: '', adopterEmail: '', adopterPhone: '', houseType: 'house', reason: '' });
    setCaptchaInput('');
    setSelectedPet(null);
    navigateTo('home');
  };

  // Support Chat Actions
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim()) return;

    chatManagerRef.current.sendMessage(chatInputText);
    addLog('info', `Chat usuario: "${chatInputText}"`);
    setChatInputText('');
  };

  return (
    <div className="app-layout">
      {/* Header and navigation bar */}
      <header className="header-nav glass">
        <div className="nav-container">
          {/* SITE ID */}
          <div className="nav-brand" onClick={() => navigateTo('home')}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px', stroke: '#8b5cf6'}}><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 2.91-3.17 3.5-3.5a1.23 1.23 0 0 1 1.5.15 1.23 1.23 0 0 1 .15 1.5c-.33.59-1.5 1.72-3.5 3.5.17.65.26 1.33.26 2C15.91 16.5 12 21 12 21S8.09 16.5 8.09 8.91c0-.67.09-1.35.26-2C6.35 5.09 5.22 3.91 4.85 3.41a1.23 1.23 0 0 1 .15-1.5 1.23 1.23 0 0 1 1.5-.15c.59.33 1.72 1.5 3.5 3.5.65-.17 1.33-.26 2-.26Z"/><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>
            PetConnect
          </div>

          {/* MAIN SECTIONS */}
          <nav>
            <ul className="nav-menu">
              <li className={`nav-item ${currentTab === 'home' ? 'active' : ''}`} onClick={() => navigateTo('home')}>Inicio</li>
              <li className={`nav-item ${currentTab === 'adopt' ? 'active' : ''}`} onClick={() => navigateTo('adopt')}>Adoptar</li>
              <li className={`nav-item ${currentTab === 'shop' ? 'active' : ''}`} onClick={() => navigateTo('shop')}>Tienda</li>
              <li className={`nav-item ${currentTab === 'services' ? 'active' : ''}`} onClick={() => navigateTo('services')}>Servicios</li>
              <li className={`nav-item ${currentTab === 'blog' ? 'active' : ''}`} onClick={() => navigateTo('blog')}>Blog de Cuidado</li>
              <li className={`nav-item ${currentTab === 'unidad2' ? 'active' : ''}`} onClick={() => navigateTo('unidad2')}>Unidad 2</li>
            </ul>
          </nav>

          {/* SEARCH & ADDITIONAL ELEMENTS */}
          <div className="nav-actions">
            {/* Live site search input */}
            <div className="search-bar-container">
              <span className="search-icon-btn">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <input 
                type="text" 
                className="search-input" 
                placeholder="Buscar en el sitio..." 
                value={searchQuery}
                onChange={handleSearchChange}
              />
              {/* Search Dropdown Dialog */}
              {isSearchOpen && (
                <div className="glass" style={{position: 'absolute', top: '45px', right: 0, width: '320px', zIndex: 120, maxHeight: '380px', overflowY: 'auto', display: 'flex', flexDirection: 'column'}}>
                  <div style={{padding: '12px', fontSize: '0.8rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)'}}>
                    <span>Resultados de búsqueda</span>
                    <button style={{background: 'none', border: 'none', color: 'inherit', cursor: 'pointer'}} onClick={() => setIsSearchOpen(false)}>Cerrar</button>
                  </div>
                  {searchResults.length === 0 ? (
                    <div style={{padding: '20px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>No se encontraron coincidencias</div>
                  ) : (
                    searchResults.map(res => (
                      <div 
                        key={res.node.id} 
                        style={{padding: '12px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', flexDirection: 'column', gap: '4px', transition: '0.2s'}} 
                        onClick={() => { navigateTo(res.node.id); setIsSearchOpen(false); setSearchQuery(''); }}
                        className="glass-interactive"
                      >
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <span style={{fontWeight: 600, fontSize: '0.9rem'}}>{res.node.label}</span>
                          <span className="search-result-score">Coincidencias</span>
                        </div>
                        <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{res.node.description}</p>
                        <div style={{fontSize: '0.65rem', color: 'var(--secondary)'}}>Encontrado en: {res.matchedFields.join(', ')}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Additional Element: Sitemap Link icon */}
            <button className="icon-btn tooltip-container" onClick={() => navigateTo('sitemap')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
              <span className="tooltip-text">Mapa del Sitio</span>
            </button>

            {/* Additional Element: Inbox Link icon */}
            <button className="icon-btn tooltip-container" onClick={() => setIsInboxOpen(true)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              {unreadInboxCount > 0 && <span className="badge">{unreadInboxCount}</span>}
              <span className="tooltip-text">Buzón de Mensajes</span>
            </button>

            {/* Additional Element: Help Link icon */}
            <button className="icon-btn tooltip-container" onClick={() => navigateTo('help')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
              <span className="tooltip-text">Centro de Ayuda</span>
            </button>

            {/* Session Actions (Login, Register, Log out) */}
            {currentUser ? (
              <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                <img src={currentUser.avatarUrl} alt="Avatar" style={{width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--primary)'}} />
                <span style={{fontSize: '0.85rem', fontWeight: 600}} className="gradient-text">{currentUser.name}</span>
                <button className="btn btn-secondary" style={{padding: '6px 12px', fontSize: '0.8rem'}} onClick={() => { sessionManager.destroySession(); addLog('info', 'Sesión cerrada por el usuario.'); navigateTo('home'); }}>Salir</button>
              </div>
            ) : (
              <div style={{display: 'flex', gap: '10px'}}>
                <button className="btn btn-secondary" style={{padding: '8px 16px', fontSize: '0.85rem'}} onClick={() => navigateTo('login')}>Entrar</button>
                <button className="btn btn-primary" style={{padding: '8px 16px', fontSize: '0.85rem'}} onClick={() => navigateTo('register')}>Registrar</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Dynamic Viewport */}
      <main className="main-content container animate-fade-in">
        
        {/* Dynamic page switches */}
        {currentTab === 'home' && (
          <div>
            <div className="hero-section">
              <div>
                <h1 className="hero-title">Tu Nuevo Mejor Amigo Te Espera</h1>
                <p className="hero-subtitle">
                  PetConnect es la plataforma líder para la adopción y el cuidado de mascotas en el hogar. Explora mascotas, adquiere productos de calidad y agenda citas veterinarias, todo respaldado por sistemas robustos con validaciones seguras y verificaciones de seguridad.
                </p>
                <div style={{display: 'flex', gap: '16px'}}>
                  <button className="btn btn-primary btn-lg" onClick={() => navigateTo('adopt')}>Adoptar una Mascota</button>
                  <button className="btn btn-secondary btn-lg" onClick={() => navigateTo('shop')}>Visitar Tienda</button>
                </div>
              </div>
              <div className="hero-img-container">
                <img src="/hero-pets.png" className="hero-img" alt="Mascotas felices en PetConnect" />
              </div>
            </div>

            <div className="section-header">
              <div>
                <h2 className="section-title">Nuevos Ingresos en Adopción</h2>
                <p style={{color: 'var(--text-muted)'}}>Perritos y gatitos rescatados que buscan un hogar amoroso.</p>
              </div>
              <button className="btn btn-secondary" onClick={() => navigateTo('adopt')}>Ver Todos</button>
            </div>

            <div className="grid-3" style={{marginBottom: '50px'}}>
              {MOCK_PETS.slice(0, 3).map(pet => (
                <div key={pet.id} className="pet-card glass glass-interactive">
                  <div className="pet-img-container">
                    <img src={pet.img} alt={pet.name} className="pet-img" />
                    <span className="pet-badge">{pet.type === 'dogs' ? 'Perro' : 'Gato'}</span>
                  </div>
                  <div className="pet-info">
                    <div className="pet-name">
                      {pet.name}
                      <span style={{fontSize: '0.8rem', color: 'var(--secondary)'}}>{pet.age}</span>
                    </div>
                    <p className="pet-breed">{pet.breed}</p>
                    <p style={{fontSize: '0.85rem', flex: 1, marginBottom: '16px'}}>{pet.desc}</p>
                    <button className="btn btn-primary" onClick={() => { setSelectedPet(pet); navigateTo('adopt'); }}>
                      Conocer a {pet.name}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Error page trigger demo box */}
            <div className="glass" style={{padding: '30px', marginTop: '60px', border: '1px dashed var(--danger-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px'}}>
              <div>
                <h3 style={{color: 'var(--accent)', marginBottom: '8px'}}>Simulación de Manejo de Errores</h3>
                <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>Haz clic en este botón para probar la página de error personalizada del sitio (404/500), requerida por las pautas de evaluación.</p>
              </div>
              <button className="btn btn-danger" onClick={() => navigateTo('error')}>Probar Página de Error</button>
            </div>
          </div>
        )}

        {/* ADOPTION PAGE & APPLICATION WORKFLOW */}
        {currentTab === 'adopt' && (
          <div>
            <h2 className="section-title" style={{marginBottom: '10px'}}>Catálogo de Adopciones</h2>
            <p style={{color: 'var(--text-secondary)', marginBottom: '30px'}}>
              Todo trámite de adopción requiere pasar por una validación de datos en tres niveles: frontend para la estructura del formulario, verificación humana (CAPTCHA) para evitar bots, y el backend para la aprobación del perfil.
            </p>

            {/* If a pet is selected, show the OOP adoption application form */}
            {selectedPet ? (
              <div className="validation-split">
                <div className="glass" style={{padding: '30px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h3 className="gradient-text">Solicitud de Adopción: {selectedPet.name}</h3>
                    <button className="btn btn-secondary" onClick={() => setSelectedPet(null)}>Cancelar</button>
                  </div>

                  <div style={{display: 'flex', gap: '16px', marginBottom: '24px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px'}}>
                    <img src={selectedPet.img} alt={selectedPet.name} style={{width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px'}} />
                    <div>
                      <h4 style={{fontSize: '1.1rem'}}>{selectedPet.name} ({selectedPet.breed})</h4>
                      <p style={{fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px'}}>{selectedPet.desc}</p>
                    </div>
                  </div>

                  <form onSubmit={handleAdoptionSubmit}>
                    <div className="form-group">
                      <label className="form-label">Nombre Completo de Adoptante *</label>
                      <input 
                        type="text" 
                        className={`form-input ${adoptionErrors.adopterName ? 'form-input-error' : ''}`}
                        placeholder="Ingresa tu nombre y apellidos"
                        value={adoptionForm.adopterName}
                        onChange={e => setAdoptionForm({...adoptionForm, adopterName: e.target.value})}
                      />
                      {adoptionErrors.adopterName && <span className="error-text">{adoptionErrors.adopterName}</span>}
                    </div>

                    <div className="grid-3" style={{gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%', marginBottom: 0}}>
                      <div className="form-group">
                        <label className="form-label">Correo Electrónico *</label>
                        <input 
                          type="email" 
                          className={`form-input ${adoptionErrors.adopterEmail ? 'form-input-error' : ''}`}
                          placeholder="nombre@ejemplo.com"
                          value={adoptionForm.adopterEmail}
                          onChange={e => setAdoptionForm({...adoptionForm, adopterEmail: e.target.value})}
                        />
                        {adoptionErrors.adopterEmail && <span className="error-text">{adoptionErrors.adopterEmail}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Teléfono de Contacto *</label>
                        <input 
                          type="tel" 
                          className={`form-input ${adoptionErrors.adopterPhone ? 'form-input-error' : ''}`}
                          placeholder="Ej. 55-1234-5678"
                          value={adoptionForm.adopterPhone}
                          onChange={e => setAdoptionForm({...adoptionForm, adopterPhone: e.target.value})}
                        />
                        {adoptionErrors.adopterPhone && <span className="error-text">{adoptionErrors.adopterPhone}</span>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Tipo de Vivienda *</label>
                      <select 
                        className="form-input" 
                        value={adoptionForm.houseType}
                        onChange={e => setAdoptionForm({...adoptionForm, houseType: e.target.value})}
                        style={{background: 'var(--bg-tertiary)'}}
                      >
                        <option value="house">Casa con jardín propio</option>
                        <option value="apartment">Departamento / Flat</option>
                        <option value="shared">Casa de renta / Compartida</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">¿Por qué deseas adoptar a {selectedPet.name}? (mín. 20 caracteres) *</label>
                      <textarea 
                        className={`form-input ${adoptionErrors.reason ? 'form-input-error' : ''}`}
                        placeholder="Cuéntanos un poco sobre ti, tu estilo de vida y cómo cuidarás a la mascota..."
                        rows={4}
                        value={adoptionForm.reason}
                        onChange={e => setAdoptionForm({...adoptionForm, reason: e.target.value})}
                      />
                      {adoptionErrors.reason && <span className="error-text">{adoptionErrors.reason}</span>}
                    </div>

                    {/* HUMAN CAPTCHA VERIFICATION */}
                    <div className="captcha-container">
                      <span className="captcha-title">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        Verificación de Usuario Humano (CAPTCHA)
                      </span>
                      <div style={{display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '12px'}}>
                        <div className="captcha-box" style={{flex: 1}}>
                          {captchaData.question}
                        </div>
                        <button type="button" className="captcha-reload-btn" onClick={() => reloadCaptcha()} title="Generar otra pregunta">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                        </button>
                      </div>
                      <input 
                        type="text" 
                        className={`form-input ${adoptionErrors.captcha ? 'form-input-error' : ''}`}
                        placeholder="Escribe el resultado de la operación matemática"
                        value={captchaInput}
                        onChange={e => setCaptchaInput(e.target.value)}
                      />
                      {adoptionErrors.captcha && <span className="error-text">{adoptionErrors.captcha}</span>}
                    </div>

                    <button type="submit" className="btn btn-primary" style={{width: '100%', padding: '12px'}}>
                      Enviar Solicitud y Validar
                    </button>
                  </form>
                </div>

                {/* Validation logs panel */}
                <div>
                  <div className="console-header">Registro de Validación en Tiempo Real</div>
                  <div className="console-log">
                    {logs.map(log => (
                      <div key={log.id} className={`console-entry ${log.type}`}>
                        <span className="console-time">[{log.time}]</span>
                        <span>{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid-3">
                {MOCK_PETS.map(pet => (
                  <div key={pet.id} className="pet-card glass glass-interactive animate-fade-in">
                    <div className="pet-img-container">
                      <img src={pet.img} alt={pet.name} className="pet-img" />
                      <span className="pet-badge">
                        {pet.type === 'dogs' ? 'Perro' : pet.type === 'cats' ? 'Gato' : 'Otros'}
                      </span>
                    </div>
                    <div className="pet-info">
                      <div className="pet-name">
                        {pet.name}
                        <span style={{fontSize: '0.8rem', color: 'var(--secondary)'}}>{pet.age}</span>
                      </div>
                      <p className="pet-breed">{pet.breed}</p>
                      <div className="pet-details">
                        <span className="pet-detail-tag">Tamaño: {pet.size}</span>
                      </div>
                      <p style={{fontSize: '0.85rem', flex: 1, marginBottom: '16px'}}>{pet.desc}</p>
                      <button className="btn btn-primary" onClick={() => { setSelectedPet(pet); reloadCaptcha(); }}>
                        Iniciar Trámite de Adopción
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SHOP PAGE */}
        {currentTab === 'shop' && (
          <div>
            <h2 className="section-title" style={{marginBottom: '10px'}}>Tienda de Artículos</h2>
            <p style={{color: 'var(--text-secondary)', marginBottom: '30px'}}>
              Alimentos balanceados, juguetes divertidos y accesorios ergonómicos. Pide en línea hoy.
            </p>

            <div className="grid-3">
              {MOCK_PRODUCTS.map(prod => (
                <div key={prod.id} className="pet-card glass glass-interactive animate-fade-in">
                  <div className="pet-img-container" style={{height: '180px'}}>
                    <img src={prod.img} alt={prod.name} className="pet-img" />
                    <span className="pet-badge" style={{background: 'var(--primary)'}}>
                      {prod.category === 'food' ? 'Alimento' : prod.category === 'toys' ? 'Juguete' : 'Accesorio'}
                    </span>
                  </div>
                  <div className="pet-info">
                    <div className="pet-name" style={{fontSize: '1.1rem'}}>
                      {prod.name}
                    </div>
                    <div style={{fontSize: '1.3rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '8px'}}>${prod.price} MXN</div>
                    <p style={{fontSize: '0.85rem', flex: 1, marginBottom: '20px'}}>{prod.desc}</p>
                    <button className="btn btn-accent" onClick={() => {
                      if (!currentUser) {
                        alert('Debes iniciar sesión para realizar compras.');
                        navigateTo('login');
                        return;
                      }
                      inboxManager.addMessage(
                        'PetConnect Tienda',
                        `Compra Procesada - ${prod.name}`,
                        `Gracias ${currentUser.name}. Se ha procesado tu compra de "${prod.name}" por $${prod.price} MXN. Te hemos enviado un correo simulado con la guía de rastreo.`
                      );
                      addLog('success', `Compra procesada con éxito en el backend para el usuario ${currentUser.email}. Producto: ${prod.name}`);
                      alert('¡Compra simulada procesada con éxito! Revisa tu buzón para la confirmación.');
                    }}>
                      Comprar Ahora
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES PAGE */}
        {currentTab === 'services' && (
          <div className="validation-split" style={{gridTemplateColumns: '1fr 1fr'}}>
            <div className="glass" style={{padding: '30px'}}>
              <h2 className="section-title gradient-text" style={{marginBottom: '10px'}}>Agendar Servicio</h2>
              <p style={{color: 'var(--text-secondary)', marginBottom: '20px'}}>Agenda una cita para tu mascota. Por favor, completa los campos.</p>
              
              <div style={{marginBottom: '20px', fontSize: '0.85rem', border: '1px solid var(--glass-border)', padding: '14px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)'}}>
                <h4 style={{color: 'var(--secondary)', marginBottom: '4px'}}>Servicios Disponibles:</h4>
                <p>• <b>Clínica Veterinaria:</b> Vacunas, consultas preventivas, urgencias.</p>
                <p>• <b>Estética Profesional:</b> Baños relajantes, cortes según la raza.</p>
                <p>• <b>Adiestramiento:</b> Clases grupales e individuales de conducta.</p>
              </div>

              <form onSubmit={e => {
                e.preventDefault();
                alert('¡Cita agendada! Hemos enviado la confirmación al buzón.');
                inboxManager.addMessage('Servicios Veterinarios', 'Confirmación de Cita', 'Se ha agendado la cita de valoración para tu mascota el día de mañana a las 10:00 AM. Recuerda traer su cartilla de vacunación.');
                addLog('success', 'Agenda de cita procesada en el backend.');
              }}>
                <div className="form-group">
                  <label className="form-label">Nombre de la Mascota *</label>
                  <input type="text" className="form-input" required placeholder="Ej. Bobby" />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo de Servicio *</label>
                  <select className="form-input" style={{background: 'var(--bg-tertiary)'}}>
                    <option value="vet">Clínica Veterinaria ($350 MXN)</option>
                    <option value="grooming">Estética y Baño ($250 MXN)</option>
                    <option value="training">Adiestramiento ($400 MXN)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Fecha de la Cita *</label>
                  <input type="date" className="form-input" required style={{background: 'var(--bg-tertiary)'}} />
                </div>
                <button type="submit" className="btn btn-primary" style={{width: '100%'}}>Agendar Cita</button>
              </form>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
              <div className="glass" style={{padding: '24px'}}>
                <h3 style={{marginBottom: '12px'}}>Clínica Veterinaria 24/7</h3>
                <p style={{fontSize: '0.9rem', marginBottom: '16px'}}>Nuestro equipo de veterinarios certificados está listo para atender cualquier duda de salud que tengas sobre tu mejor amigo.</p>
                <span style={{fontSize: '0.85rem', color: 'var(--secondary)'}}>Urgencias directas al: 800-PET-CARE</span>
              </div>
              <div className="glass" style={{padding: '24px'}}>
                <h3 style={{marginBottom: '12px'}}>Estética Canina y Felina</h3>
                <p style={{fontSize: '0.9rem'}}>Baños terapéuticos, corte de pelo profesional, vaciado de glándulas, limpieza de oídos y corte de uñas con amor y paciencia.</p>
              </div>
            </div>
          </div>
        )}

        {/* BLOG PAGE */}
        {currentTab === 'blog' && (
          <div>
            <h2 className="section-title" style={{marginBottom: '10px'}}>Blog de Cuidado y Nutrición</h2>
            <p style={{color: 'var(--text-secondary)', marginBottom: '30px'}}>Aprende a cuidar mejor a tus mascotas con artículos escritos por nuestros veterinarios asociados.</p>

            <div className="grid-3">
              <div className="pet-card glass glass-interactive">
                <div className="pet-img-container" style={{height: '160px'}}>
                  <img src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=600&auto=format&fit=crop" className="pet-img" alt="Salud" />
                </div>
                <div className="pet-info">
                  <h3 style={{fontSize: '1.1rem', marginBottom: '8px'}}>¿Cada cuánto vacunar a un cachorro?</h3>
                  <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Conoce el esquema de vacunación básico y por qué es vital cumplir con los periodos estipulados para evitar parvovirus y moquillo.</p>
                </div>
              </div>
              <div className="pet-card glass glass-interactive">
                <div className="pet-img-container" style={{height: '160px'}}>
                  <img src="https://images.unsplash.com/photo-1544568100-847a948585b9?q=80&w=600&auto=format&fit=crop" className="pet-img" alt="Alimentación" />
                </div>
                <div className="pet-info">
                  <h3 style={{fontSize: '1.1rem', marginBottom: '8px'}}>Nutrición: Alimento seco vs húmedo</h3>
                  <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Una comparativa exhaustiva sobre los beneficios de mezclar croquetas con latas húmedas para mejorar la hidratación renal de los gatos.</p>
                </div>
              </div>
              <div className="pet-card glass glass-interactive">
                <div className="pet-img-container" style={{height: '160px'}}>
                  <img src="https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?q=80&w=600&auto=format&fit=crop" className="pet-img" alt="Historia" />
                </div>
                <div className="pet-info">
                  <h3 style={{fontSize: '1.1rem', marginBottom: '8px'}}>Historia de Éxito: Toby encuentra hogar</h3>
                  <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Toby pasó 8 meses en nuestro refugio. Hoy es el guardián y compañero inseparable de la familia Reyes, llenando su vida de juegos.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REGISTRATION PAGE */}
        {currentTab === 'register' && (
          <div className="validation-split">
            <div className="glass" style={{padding: '30px'}}>
              <h2 className="section-title gradient-text" style={{marginBottom: '10px'}}>Crear Cuenta</h2>
              <p style={{color: 'var(--text-secondary)', marginBottom: '20px'}}>
                Llena los datos requeridos. Tu información será procesada por validaciones en el frontend, backend y verificación de usuario humano (CAPTCHA).
              </p>

              <form onSubmit={handleRegisterSubmit}>
                <div className="form-group">
                  <label className="form-label">Nombre Completo *</label>
                  <input 
                    type="text" 
                    className={`form-input ${registerErrors.name ? 'form-input-error' : ''}`}
                    placeholder="Tu nombre completo"
                    value={registerForm.name}
                    onChange={e => setRegisterForm({...registerForm, name: e.target.value})}
                  />
                  {registerErrors.name && <span className="error-text">{registerErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Correo Electrónico *</label>
                  <input 
                    type="email" 
                    className={`form-input ${registerErrors.email ? 'form-input-error' : ''}`}
                    placeholder="ejemplo@correo.com"
                    value={registerForm.email}
                    onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                  />
                  {registerErrors.email && <span className="error-text">{registerErrors.email}</span>}
                  <span style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Prueba con "admin@petconnect.com" para forzar un error de correo ya existente en el servidor.</span>
                </div>

                <div className="grid-3" style={{gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%', marginBottom: 0}}>
                  <div className="form-group">
                    <label className="form-label">Contraseña *</label>
                    <input 
                      type="password" 
                      className={`form-input ${registerErrors.password ? 'form-input-error' : ''}`}
                      placeholder="••••••••"
                      value={registerForm.password}
                      onChange={e => setRegisterForm({...registerForm, password: e.target.value})}
                    />
                    {registerErrors.password && <span className="error-text">{registerErrors.password}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirmar Contraseña *</label>
                    <input 
                      type="password" 
                      className={`form-input ${registerErrors.confirmPassword ? 'form-input-error' : ''}`}
                      placeholder="••••••••"
                      value={registerForm.confirmPassword}
                      onChange={e => setRegisterForm({...registerForm, confirmPassword: e.target.value})}
                    />
                    {registerErrors.confirmPassword && <span className="error-text">{registerErrors.confirmPassword}</span>}
                  </div>
                </div>

                {/* HUMAN CAPTCHA VERIFICATION */}
                <div className="captcha-container">
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                    <span className="captcha-title" style={{marginBottom: 0}}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      Verificación de Usuario Humano
                    </span>
                    <button type="button" className="inbox-action-btn" onClick={toggleCaptchaType} style={{fontSize: '0.7rem', color: 'var(--secondary)'}}>
                      Cambiar a {captchaType === 'math' ? 'Texto' : 'Matemático'}
                    </button>
                  </div>
                  
                  <div style={{display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '12px'}}>
                    <div className="captcha-box" style={{flex: 1, letterSpacing: captchaType === 'text' ? '8px' : '3px'}}>
                      {captchaData.question}
                    </div>
                    <button type="button" className="captcha-reload-btn" onClick={() => reloadCaptcha()} title="Generar otro CAPTCHA">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                    </button>
                  </div>
                  <input 
                    type="text" 
                    className={`form-input ${registerErrors.captcha ? 'form-input-error' : ''}`}
                    placeholder={captchaType === 'math' ? 'Resultado numérico' : 'Escribe las letras en mayúscula'}
                    value={captchaInput}
                    onChange={e => setCaptchaInput(e.target.value)}
                  />
                  {registerErrors.captcha && <span className="error-text">{registerErrors.captcha}</span>}
                </div>

                <button type="submit" className="btn btn-primary" style={{width: '100%', padding: '12px'}} disabled={isRegisterLoading}>
                  {isRegisterLoading ? (
                    <>
                      <span className="spinner" style={{marginRight: '8px'}}></span>
                      Validando en Servidor...
                    </>
                  ) : 'Crear Cuenta'}
                </button>
              </form>

              <p style={{fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px'}}>
                ¿Ya tienes cuenta? <span style={{color: 'var(--primary)', cursor: 'pointer', fontWeight: 600}} onClick={() => navigateTo('login')}>Inicia sesión</span>
              </p>
            </div>

            {/* Live Interactive Logger */}
            <div>
              <div className="console-header">Consola de Validación en Tiempo Real</div>
              <div className="console-log">
                {logs.map(log => (
                  <div key={log.id} className={`console-entry ${log.type}`}>
                    <span className="console-time">[{log.time}]</span>
                    <span>{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LOGIN PAGE */}
        {currentTab === 'login' && (
          <div style={{maxWidth: '450px', margin: '0 auto'}} className="glass animate-fade-in">
            <div style={{padding: '40px 30px'}}>
              <h2 className="section-title gradient-text" style={{marginBottom: '10px', textAlign: 'center'}}>Iniciar Sesión</h2>
              <p style={{color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem', marginBottom: '24px'}}>
                Accede para gestionar tus adopciones y compras.
              </p>

              <form onSubmit={handleLoginSubmit}>
                {loginErrors.global && (
                  <div className="glass" style={{padding: '12px', background: 'var(--danger-bg)', borderColor: 'var(--danger)', color: 'var(--danger)', fontSize: '0.85rem', borderRadius: '8px', marginBottom: '16px'}}>
                    {loginErrors.global}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Correo Electrónico</label>
                  <input 
                    type="email" 
                    className={`form-input ${loginErrors.email ? 'form-input-error' : ''}`}
                    placeholder="nombre@ejemplo.com"
                    value={loginForm.email}
                    onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                  />
                  {loginErrors.email && <span className="error-text">{loginErrors.email}</span>}
                </div>

                <div className="form-group">
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <label className="form-label">Contraseña</label>
                    <span style={{fontSize: '0.8rem', color: 'var(--primary)', cursor: 'pointer'}} onClick={() => navigateTo('recovery')}>¿La olvidaste?</span>
                  </div>
                  <input 
                    type="password" 
                    className={`form-input ${loginErrors.password ? 'form-input-error' : ''}`}
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  />
                  {loginErrors.password && <span className="error-text">{loginErrors.password}</span>}
                  <span style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px'}}>
                    Credenciales válidas: admin@petconnect.com / Admin123
                  </span>
                </div>

                <button type="submit" className="btn btn-primary" style={{width: '100%', padding: '12px', marginTop: '10px'}} disabled={isLoginLoading}>
                  {isLoginLoading ? (
                    <>
                      <span className="spinner" style={{marginRight: '8px'}}></span>
                      Validando credenciales...
                    </>
                  ) : 'Iniciar Sesión'}
                </button>
              </form>
              
              <p style={{fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px'}}>
                ¿No tienes cuenta? <span style={{color: 'var(--primary)', cursor: 'pointer', fontWeight: 600}} onClick={() => navigateTo('register')}>Regístrate hoy</span>
              </p>
            </div>
          </div>
        )}

        {/* PASSWORD RECOVERY PAGE */}
        {currentTab === 'recovery' && (
          <div style={{maxWidth: '450px', margin: '0 auto'}} className="glass animate-fade-in">
            <div style={{padding: '40px 30px'}}>
              <h2 className="section-title gradient-text" style={{marginBottom: '10px', textAlign: 'center'}}>Recuperar Contraseña</h2>
              <p style={{color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem', marginBottom: '24px'}}>
                Ingresa tu correo electrónico registrado y te enviaremos un código de recuperación.
              </p>

              <form onSubmit={handleRecoverySubmit}>
                {recoverySuccess && (
                  <div className="glass" style={{padding: '12px', background: 'var(--success-bg)', borderColor: 'var(--success)', color: 'var(--success)', fontSize: '0.85rem', borderRadius: '8px', marginBottom: '16px'}}>
                    {recoverySuccess}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Correo Electrónico Registrado</label>
                  <input 
                    type="email" 
                    className={`form-input ${recoveryErrors.email ? 'form-input-error' : ''}`}
                    placeholder="nombre@ejemplo.com"
                    value={recoveryEmail}
                    onChange={e => setRecoveryEmail(e.target.value)}
                  />
                  {recoveryErrors.email && <span className="error-text">{recoveryErrors.email}</span>}
                  <span style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px'}}>
                    Prueba con: admin@petconnect.com (registrado) o cualquier otro (no registrado).
                  </span>
                </div>

                <button type="submit" className="btn btn-primary" style={{width: '100%', padding: '12px', marginTop: '10px'}} disabled={isRecoveryLoading}>
                  {isRecoveryLoading ? <span className="spinner"></span> : 'Enviar Código'}
                </button>
              </form>

              <button className="btn btn-secondary" style={{width: '100%', marginTop: '12px'}} onClick={() => navigateTo('login')}>
                Regresar al Login
              </button>
            </div>
          </div>
        )}

        {/* FAQ & HELP CENTER */}
        {currentTab === 'help' && (
          <div style={{maxWidth: '800px', margin: '0 auto'}}>
            <h2 className="section-title gradient-text" style={{marginBottom: '10px'}}>Centro de Ayuda y Preguntas Frecuentes</h2>
            <p style={{color: 'var(--text-secondary)', marginBottom: '30px'}}>
              Todo lo que necesitas saber acerca del proceso de adopción de mascotas, envío de alimentos de la tienda, y reembolsos.
            </p>

            <div className="glass" style={{padding: '30px'}}>
              <div className="accordion-item">
                <h4 className="accordion-trigger">¿Cuáles son los requisitos para adoptar?</h4>
                <p className="accordion-content">
                  Para adoptar una mascota en PetConnect, debes ser mayor de edad, llenar la solicitud de adopción, proporcionar comprobante de domicilio (para validar que la mascota tendrá espacio adecuado) y pasar una entrevista virtual con nuestro equipo.
                </p>
              </div>
              <div className="accordion-item">
                <h4 className="accordion-trigger">¿Tienen costo las adopciones?</h4>
                <p className="accordion-content">
                  No, la adopción es 100% gratuita. Sin embargo, todas nuestras mascotas se entregan desparasitadas, vacunadas y esterilizadas. Aceptamos donativos voluntarios para continuar financiando el rescate de otros animales.
                </p>
              </div>
              <div className="accordion-item">
                <h4 className="accordion-trigger">¿Cuál es el tiempo de entrega de la tienda?</h4>
                <p className="accordion-content">
                  Las compras de alimentos y juguetes se procesan de inmediato en el backend. Las entregas toman de 24 a 48 horas hábiles dentro de la zona metropolitana.
                </p>
              </div>
              <div className="accordion-item">
                <h4 className="accordion-trigger">¿Cómo agendo cita con el veterinario?</h4>
                <p className="accordion-content">
                  Dirígete a la sección de "Servicios", llena el formulario con el nombre de tu mascota y selecciona la especialidad requerida. Recibirás un recordatorio en tu buzón personal.
                </p>
              </div>
            </div>

            <div className="glass" style={{padding: '24px', marginTop: '30px', textAlign: 'center'}}>
              <h3 style={{marginBottom: '10px'}}>¿No encuentras lo que buscas?</h3>
              <p style={{fontSize: '0.9rem', marginBottom: '16px'}}>Contáctanos directamente mediante nuestro formulario o conversa con un asesor en el chat de soporte.</p>
              <div style={{display: 'flex', justifyContent: 'center', gap: '16px'}}>
                <button className="btn btn-primary" onClick={() => navigateTo('contact')}>Formulario de Contacto</button>
                <button className="btn btn-secondary" onClick={() => setIsChatOpen(true)}>Abrir Chat de Soporte</button>
              </div>
            </div>
          </div>
        )}

        {/* CONTACT US FORM */}
        {currentTab === 'contact' && (
          <div className="validation-split" style={{gridTemplateColumns: '1.2fr 0.8fr'}}>
            <div className="glass" style={{padding: '30px'}}>
              <h2 className="section-title gradient-text" style={{marginBottom: '10px'}}>Contáctanos</h2>
              <p style={{color: 'var(--text-secondary)', marginBottom: '20px'}}>Escríbenos y un asesor te responderá por correo electrónico.</p>
              
              {contactSuccess && (
                <div className="glass" style={{padding: '12px', background: 'var(--success-bg)', borderColor: 'var(--success)', color: 'var(--success)', fontSize: '0.85rem', borderRadius: '8px', marginBottom: '16px'}}>
                  {contactSuccess}
                </div>
              )}

              <form onSubmit={handleContactSubmit}>
                <div className="form-group">
                  <label className="form-label">Nombre Completo *</label>
                  <input 
                    type="text" 
                    className={`form-input ${contactErrors.name ? 'form-input-error' : ''}`}
                    placeholder="Escribe tu nombre"
                    value={contactForm.name}
                    onChange={e => setContactForm({...contactForm, name: e.target.value})}
                  />
                  {contactErrors.name && <span className="error-text">{contactErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Correo de Contacto *</label>
                  <input 
                    type="email" 
                    className={`form-input ${contactErrors.email ? 'form-input-error' : ''}`}
                    placeholder="nombre@correo.com"
                    value={contactForm.email}
                    onChange={e => setContactForm({...contactForm, email: e.target.value})}
                  />
                  {contactErrors.email && <span className="error-text">{contactErrors.email}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Mensaje *</label>
                  <textarea 
                    className={`form-input ${contactErrors.message ? 'form-input-error' : ''}`}
                    placeholder="Describe tu duda detalladamente..."
                    rows={5}
                    value={contactForm.message}
                    onChange={e => setContactForm({...contactForm, message: e.target.value})}
                  />
                  {contactErrors.message && <span className="error-text">{contactErrors.message}</span>}
                </div>
                <button type="submit" className="btn btn-primary" style={{width: '100%'}}>Enviar Mensaje</button>
              </form>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div className="glass" style={{padding: '24px'}}>
                <h4 style={{color: 'var(--secondary)', marginBottom: '8px'}}>Sucursal Principal</h4>
                <p style={{fontSize: '0.9rem'}}>Av. de las Mascotas #450, Col. Bosques, Ciudad de México.</p>
              </div>
              <div className="glass" style={{padding: '24px'}}>
                <h4 style={{color: 'var(--primary)', marginBottom: '8px'}}>Teléfonos</h4>
                <p style={{fontSize: '0.9rem'}}>Atención a Clientes: 55-9000-PETS</p>
                <p style={{fontSize: '0.9rem'}}>Clínica Veterinaria: 55-8000-CARE</p>
              </div>
            </div>
          </div>
        )}

        {/* VISUAL INTERACTIVE SITEMAP (Required: Mapas de sitio) */}
        {currentTab === 'sitemap' && (
          <div className="glass sitemap-visual-container">
            <h2 className="section-title gradient-text" style={{marginBottom: '10px'}}>Mapa Estructural del Sitio Web</h2>
            <p style={{color: 'var(--text-secondary)', marginBottom: '30px'}}>
              Representación visual e interactiva del sitemap generado mediante la clase <code>Sitemap</code> y sus nodos. 
              <b> Haz clic en cualquier nodo para navegar instantáneamente a esa página.</b>
            </p>

            <div className="sitemap-tree">
              {/* Level 1: Root */}
              <div className="sitemap-level">
                <div className="sitemap-parent-node glass pulse-border-glow" onClick={() => navigateTo('home')} style={{cursor: 'pointer', borderRadius: '12px', borderLeftColor: '#8b5cf6'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <span>PetConnect Portal (ID: root)</span>
                    <span className="node-type-badge main" style={{background: '#8b5cf6', color: '#fff'}}>Raíz</span>
                  </div>
                  <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 'normal'}}>Nodo principal del sitio web orientado a objetos.</p>
                </div>
              </div>

              {/* Level 2: Main Sections */}
              <div>
                <h3 style={{fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '1px'}}>Secciones Principales (Páginas Primarias)</h3>
                <div className="sitemap-children-grid">
                  {sitemapRef.current.root.getNodesByType('main').map(node => (
                    <div key={node.id} className="sitemap-node-card glass-interactive" onClick={() => navigateTo(node.id)}>
                      <div>
                        <div className="sitemap-node-label">{node.label}</div>
                        <div className="sitemap-node-desc">{node.description}</div>
                      </div>
                      <div className="sitemap-node-meta">
                        <span style={{color: 'var(--text-muted)'}}>{node.url}</span>
                        <span className="node-type-badge main">Principal</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Level 3: Secondary Sections */}
              <div>
                <h3 style={{fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '1px'}}>Secciones Secundarias (Categorías Internas)</h3>
                <div className="sitemap-children-grid">
                  {sitemapRef.current.root.getNodesByType('secondary').map(node => (
                    <div key={node.id} className="sitemap-node-card glass-interactive" onClick={() => navigateTo(node.id.split('-')[0])}>
                      <div>
                        <div className="sitemap-node-label">{node.label}</div>
                        <div className="sitemap-node-desc">{node.description}</div>
                      </div>
                      <div className="sitemap-node-meta">
                        <span style={{color: 'var(--text-muted)'}}>{node.url}</span>
                        <span className="node-type-badge secondary">Secundario</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Level 4: Additional Elements */}
              <div>
                <h3 style={{fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '1px'}}>Elementos Adicionales (Acciones del Navbar)</h3>
                <div className="sitemap-children-grid">
                  {sitemapRef.current.root.getNodesByType('additional').map(node => (
                    <div key={node.id} className="sitemap-node-card glass-interactive" onClick={() => {
                      if (node.id === 'chat') setIsChatOpen(true);
                      else if (node.id === 'inbox') setIsInboxOpen(true);
                      else navigateTo(node.id);
                    }}>
                      <div>
                        <div className="sitemap-node-label">{node.label}</div>
                        <div className="sitemap-node-desc">{node.description}</div>
                      </div>
                      <div className="sitemap-node-meta">
                        <span style={{color: 'var(--text-muted)'}}>{node.url}</span>
                        <span className="node-type-badge additional">Adicional</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
            UNIDAD 2 - SECCIÓN INTEGRADA PARA EVALUACIÓN DE REQUISITOS
            ========================================================================= */}
        {currentTab === 'unidad2' && (
          <div className="animate-fade-in">
            <h2 className="section-title gradient-text" style={{marginBottom: '10px'}}>
              Evaluación de Requisitos - Unidad 2
            </h2>
            <p style={{color: 'var(--text-secondary)', marginBottom: '30px'}}>
              Demostración interactiva de eventos del ratón, funciones síncronas/asíncronas, transiciones suaves y animaciones CSS en tarjetas.
            </p>

            <div className="validation-split" style={{gridTemplateColumns: '1.2fr 0.8fr', gap: '30px'}}>
              {/* Columna Izquierda: Catálogo de Mascotas y Acciones */}
              <div>
                <div style={{display: 'flex', gap: '16px', marginBottom: '20px'}}>
                  {/* REQUISITO: Función Asíncrona con async/await y fetch simulación */}
                  <button 
                    className="btn btn-primary u2-btn" 
                    onClick={handleLoadRemotePet} 
                    disabled={u2IsLoading}
                  >
                    {u2IsLoading ? (
                      <>
                        <span className="spinner" style={{marginRight: '8px'}}></span>
                        Cargando... (Asíncrono)
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '8px'}}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        Cargar Mascota Remota (Asíncrono)
                      </>
                    )}
                  </button>

                  {/* Acción para Agregar (Anima con entrada al agregar) */}
                  <button className="btn btn-secondary u2-btn" onClick={handleAddCustomPet}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '8px'}}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Agregar Local (Animado)
                  </button>
                </div>

                {/* Grid de Tarjetas de Mascotas */}
                <div className="grid-3" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px'}}>
                  {u2Pets.map(pet => {
                    const isDeleting = u2DeletingPetId === pet.id;
                    const isFavorite = u2FavoritePets.has(pet.id);
                    const showFloatingHeart = u2FloatingHeartPetId === pet.id;
                    
                    return (
                      <div 
                        key={pet.id} 
                        /* REQUISITO: Animaciones de Entrada (animate-add) y Salida (animate-delete) */
                        /* REQUISITO: Transiciones suaves en tarjetas y hovers (.u2-pet-card) */
                        className={`pet-card glass u2-pet-card ${isDeleting ? 'animate-delete' : 'animate-add'}`}
                        /* REQUISITO: Evento de mouse mouseover (onMouseEnter) */
                        onMouseEnter={() => logMouseEvent('mouseover', pet.name)}
                        /* REQUISITO: Evento de mouse mouseout (onMouseLeave) */
                        onMouseLeave={() => logMouseEvent('mouseout', pet.name)}
                        /* REQUISITO: Evento de mouse click (onClick) */
                        onClick={() => handleU2PetClick(pet)}
                        /* REQUISITO: Evento de mouse dblclick (onDoubleClick) */
                        onDoubleClick={() => handleU2PetDblClick(pet)}
                        style={{cursor: 'pointer'}}
                      >
                        {/* Overlay del Corazón flotante al dar doble clic */}
                        {showFloatingHeart && (
                          <div className="floating-heart">❤️</div>
                        )}

                        <div className="pet-img-container" style={{height: '160px', overflow: 'hidden'}}>
                          {/* REQUISITO: Transición en la imagen (.u2-pet-img) */}
                          <img src={pet.img} alt={pet.name} className="pet-img u2-pet-img" />
                          <span className="pet-badge">{pet.type === 'dogs' ? 'Perro' : pet.type === 'cats' ? 'Gato' : 'Otros'}</span>
                          
                          {/* Botón para Eliminar Mascota (Desencadena animación de salida) */}
                          <button 
                            style={{position: 'absolute', top: '12px', right: '12px', background: 'rgba(239, 68, 68, 0.9)', border: 'none', width: '28px', height: '28px', borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5}}
                            onClick={(e) => { e.stopPropagation(); handleDeletePet(pet.id, pet.name); }}
                            title="Eliminar Mascota (Animación de salida)"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          </button>
                        </div>

                        <div className="pet-info" style={{padding: '16px'}}>
                          <div className="pet-name" style={{fontSize: '1.1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            {pet.name}
                            
                            {/* REQUISITO: Animación latido corazón en favorito (pulse-heart-icon) */}
                            {isFavorite && (
                              <span className="pulse-heart-icon" style={{color: 'var(--accent)', fontSize: '1.1rem'}}>❤️</span>
                            )}
                          </div>
                          <p className="pet-breed" style={{fontSize: '0.8rem', marginBottom: '8px'}}>{pet.breed}</p>
                          <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{pet.age}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Columna Derecha: Detalle de Mascota Seleccionada y Monitor de Eventos */}
              <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
                {/* Panel de Detalles con Cálculo Síncrono */}
                <div className="glass" style={{padding: '20px'}}>
                  <h3 className="gradient-text" style={{marginBottom: '14px', fontSize: '1.15rem'}}>Detalles de Mascota</h3>
                  
                  {u2SelectedPet ? (
                    <div>
                      <div style={{display: 'flex', gap: '12px', marginBottom: '16px'}}>
                        <img 
                          src={u2SelectedPet.img} 
                          alt={u2SelectedPet.name} 
                          style={{width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px'}} 
                        />
                        <div>
                          <h4 style={{fontSize: '1rem'}}>{u2SelectedPet.name}</h4>
                          <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{u2SelectedPet.breed}</p>
                        </div>
                      </div>
                      
                      <div style={{display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '12px'}}>
                        <p style={{fontSize: '0.85rem'}}><b>Edad Declarada:</b> {u2SelectedPet.age}</p>
                        
                        {/* REQUISITO: Función Síncrona que calcula de forma inmediata la edad en años humanos */}
                        <div 
                          style={{background: 'rgba(139, 92, 246, 0.1)', border: '1px solid var(--primary)', borderRadius: '8px', padding: '12px', marginTop: '6px'}}
                        >
                          <span style={{fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 'bold', display: 'block', marginBottom: '4px'}}>
                            Función Síncrona (Calculado al Instante)
                          </span>
                          <span style={{fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)'}}>
                            Edad Equivalente Humana: {u2EquivalentAge} años
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>
                      Haz clic sobre una tarjeta de mascota para seleccionarla y calcular su edad síncronamente.
                    </p>
                  )}
                </div>

                {/* Panel Monitor de Eventos del Mouse */}
                <div className="glass" style={{padding: '20px'}}>
                  <h3 style={{marginBottom: '10px', fontSize: '1.15rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <span>Monitor de Eventos</span>
                    <button 
                      className="inbox-action-btn" 
                      onClick={() => setU2MouseLogs(['Esperando eventos del mouse...'])}
                      style={{fontSize: '0.75rem'}}
                    >
                      Limpiar
                    </button>
                  </h3>
                  <p style={{fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px'}}>
                    <b>Requeridos:</b> mouseover, mouseout, click, dblclick (doble clic en tarjeta para marcar favorita).
                  </p>
                  
                  <div className="console-log" style={{height: '200px', padding: '10px', background: '#05060b', fontSize: '0.75rem'}}>
                    {u2MouseLogs.map((log, index) => (
                      <div 
                        key={index} 
                        className="console-entry info" 
                        style={{
                          color: log.includes('click') 
                            ? '#22d3ee' 
                            : log.includes('dblclick') 
                              ? '#f472b6' 
                              : log.includes('mouseover') 
                                ? '#c084fc' 
                                : '#64748b'
                        }}
                      >
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOM ERROR PAGE (Required: Página de error) */}
        {currentTab === 'error' && (
          <div className="glass error-page-container animate-fade-in">
            <div className="error-code">404</div>
            <h2 className="error-title">Recurso no Encontrado</h2>
            <p className="error-desc">
              Lo sentimos, la sección que intentas consultar no existe o ha sido movida temporalmente. Se ha reportado la falla de ruteo al panel de diagnóstico de seguridad.
            </p>
            <div style={{display: 'flex', gap: '16px'}}>
              <button className="btn btn-primary" onClick={() => navigateTo('home')}>Ir al Inicio</button>
              <button className="btn btn-secondary" onClick={() => navigateTo(previousTab)}>Regresar</button>
              <button className="btn btn-danger" onClick={() => { addLog('info', 'Error 500 simulado por usuario.'); alert('Simulación: Error del Servidor 500 (Excepción interna del sistema).'); }}>Forzar Error 500</button>
            </div>
          </div>
        )}

      </main>

      {/* Floating Chat Button (Additional Element: Chat) */}
      <button 
        style={{position: 'fixed', bottom: '24px', right: '24px', zIndex: 90, width: '56px', height: '56px', borderRadius: '50%', boxShadow: '0 8px 24px rgba(139, 92, 246, 0.4)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'}}
        className="gradient-bg pulse-border-glow"
        onClick={() => setIsChatOpen(true)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color: 'white'}}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </button>

      {/* CHAT PANEL DRAWER */}
      {isChatOpen && (
        <div>
          <div className="panel-backdrop" onClick={() => setIsChatOpen(false)}></div>
          <div className="panel-container">
            <div className="panel-header">
              <span className="panel-title">Chat de Soporte Técnico</span>
              <button className="panel-close" onClick={() => setIsChatOpen(false)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            <div className="chat-messages">
              {chatMessages.map(msg => (
                <div key={msg.id} className={`chat-bubble-container ${msg.sender}`}>
                  <div className="chat-bubble">
                    {msg.text}
                  </div>
                  <span className="chat-time">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>

            <form className="chat-input-area" onSubmit={handleSendChatMessage}>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Escribe tu duda..." 
                value={chatInputText}
                onChange={e => setChatInputText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{padding: '10px 16px'}}>Enviar</button>
            </form>
          </div>
        </div>
      )}

      {/* INBOX PANEL DRAWER */}
      {isInboxOpen && (
        <div>
          <div className="panel-backdrop" onClick={() => setIsInboxOpen(false)}></div>
          <div className="panel-container">
            <div className="panel-header">
              <span className="panel-title">Buzón de Notificaciones</span>
              <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                <button className="inbox-action-btn" onClick={() => { inboxManager.clearAll(); addLog('info', 'Buzón vaciado.'); }} style={{fontSize: '0.75rem'}}>Vaciar</button>
                <button className="panel-close" onClick={() => setIsInboxOpen(false)}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            </div>

            <div className="inbox-list">
              {inboxMessages.length === 0 ? (
                <div style={{padding: '40px', textAlign: 'center', color: 'var(--text-muted)'}}>No tienes mensajes nuevos</div>
              ) : (
                inboxMessages.map(msg => (
                  <div 
                    key={msg.id} 
                    className={`inbox-item ${!msg.read ? 'unread' : ''}`}
                    onClick={() => inboxManager.markAsRead(msg.id)}
                  >
                    <div className="inbox-item-header">
                      <span className="inbox-sender">{msg.sender}</span>
                      <span className="inbox-date">{new Date(msg.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <h4 className="inbox-title">{msg.title}</h4>
                    <p className="inbox-excerpt">{msg.content}</p>
                    <div className="inbox-actions">
                      {!msg.read && (
                        <button className="inbox-action-btn" onClick={(e) => { e.stopPropagation(); inboxManager.markAsRead(msg.id); }}>
                          Marcar Leído
                        </button>
                      )}
                      <button className="inbox-action-btn delete" onClick={(e) => { e.stopPropagation(); inboxManager.deleteMessage(msg.id); addLog('info', `Mensaje eliminado: ${msg.title}`); }}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="glass" style={{padding: '30px 24px', borderTop: '1px solid var(--glass-border)', textAlign: 'center', marginTop: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)'}}>
        <div className="container" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
          <div>© 2026 PetConnect Inc. Programación Orientada a Objetos - Todos los derechos reservados.</div>
          <div style={{display: 'flex', gap: '16px'}}>
            <span style={{cursor: 'pointer'}} onClick={() => navigateTo('sitemap')}>Mapa de Sitio</span>
            <span style={{cursor: 'pointer'}} onClick={() => navigateTo('help')}>Ayuda</span>
            <span style={{cursor: 'pointer'}} onClick={() => navigateTo('contact')}>Contacto</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
