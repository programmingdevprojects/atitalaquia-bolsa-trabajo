import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  setDoc
} from 'firebase/firestore';
import {
  Building2,
  Users,
  GitMerge,
  Megaphone,
  LayoutDashboard,
  MapPin,
  Briefcase,
  Search,
  PlusCircle,
  CheckCircle2,
  Clock,
  Phone,
  Sparkles,
  Copy,
  Check,
  Calendar,
  Award,
  ArrowRight,
  Filter,
  Wrench,
  GraduationCap,
  HardHat,
  UserPlus,
  Send,
  FileText,
  ChevronRight,
  MessageSquare,
  AlertCircle,
  X,
  TrendingUp,
  Handshake,
  Share2,
  Trash2
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN DE FIREBASE Y CONSTANTES
// ==========================================
const appId = typeof __app_id !== 'undefined' ? __app_id : 'atitalaquia-informa-2027';
const firebaseConfig = typeof __firebase_config !== 'undefined' && __firebase_config
  ? JSON.parse(__firebase_config)
  : null;

let app = null;
let auth = null;
let db = null;

if (firebaseConfig) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (err) {
    console.error('Error al inicializar Firebase:', err);
  }
}

const MUNICIPIOS = [
  'Atitalaquia',
  'Tula de Allende',
  'Tlahuelilpan',
  'Tlaxcoapan',
  'Mixquiahuala',
  'Progreso de Obregón',
  'Actopan',
  'Tepeji del Río',
  'Tetepango',
  'Atotonilco de Tula'
];

const CATEGORIAS_TALENTO = [
  'Oficio Especializado',
  'Técnico Industrial',
  'Profesionista / Ingeniería',
  'Joven / Primer Empleo',
  'Comercio y Servicios'
];

const SECTORES_EMPRESA = [
  'Industrial / Manufactura',
  'Construcción y Montaje',
  'Logística y Transporte',
  'Química y Energía',
  'Comercio y Servicios',
  'Agroindustria'
];

const ETAPAS_VINCULACION = [
  { id: 'Vinculado / Enviado a Empresa', color: 'bg-sky-100 text-sky-800 border-sky-200', dot: 'bg-sky-500' },
  { id: 'Entrevista Programada', color: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  { id: 'En Pruebas Técnicas', color: 'bg-purple-100 text-purple-800 border-purple-200', dot: 'bg-purple-500' },
  { id: 'Contratado', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  { id: 'En Seguimiento / Reubicar', color: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-500' }
];

// ==========================================
// DATOS SEMILLA REALISTAS (VALLE DEL MEZQUITAL)
// ==========================================
const INITIAL_VACANTES = [
  {
    seedId: 'vac-1',
    empresa: 'Aceros y Montajes del Mezquital S.A.',
    sector: 'Construcción y Montaje',
    ubicacionDetalle: 'Parque Industrial Atitalaquia',
    municipio: 'Atitalaquia',
    puesto: 'Soldador Pailero Especializado (TIG / MIG)',
    categoria: 'Oficio Especializado',
    salario: '$16,000 - $21,000 MXN mensual + Prestaciones',
    plazas: 4,
    requisitos: 'Lectura de planos isométricos, corte con oxicorte, experiencia en tubería industrial y disponibilidad para rolar turnos.',
    habilidadesClave: ['Soldadura TIG', 'Pailería', 'Lectura de Planos', 'Seguridad Industrial'],
    contacto: 'Ing. Roberto Morales - RH (778-104-2290)',
    urgente: true,
    fechaCreacion: '2026-12-14'
  },
  {
    seedId: 'vac-2',
    empresa: 'Química y Derivados de Hidalgo',
    sector: 'Química y Energía',
    ubicacionDetalle: 'Zona Industrial Bojay',
    municipio: 'Atitalaquia',
    puesto: 'Ingeniero de Procesos y Seguridad (EHS)',
    categoria: 'Profesionista / Ingeniería',
    salario: '$22,000 - $26,000 MXN mensual',
    plazas: 1,
    requisitos: 'Ing. Químico, Industrial o Ambiental. Conocimiento normas STPS, supervisión de planta continua y manejo de brigadas.',
    habilidadesClave: ['Normas STPS', 'Procesos Químicos', 'Seguridad e Higiene', 'ISO 14001'],
    contacto: 'Lic. Mariana Téllez (773-118-4501)',
    urgente: false,
    fechaCreacion: '2026-12-15'
  },
  {
    seedId: 'vac-3',
    empresa: 'Centro Logístico Corredor Tula-Tepeji',
    sector: 'Logística y Transporte',
    ubicacionDetalle: 'Corredor Jorobas - Tula',
    municipio: 'Tula de Allende',
    puesto: 'Operador de Montacargas Hombre Sentado / Reach',
    categoria: 'Técnico Industrial',
    salario: '$12,500 - $14,800 MXN mensual + Bonos',
    plazas: 6,
    requisitos: 'DC-3 vigente o experiencia comprobable de 1 año en almacén, acomodo de tarimas e inventarios.',
    habilidadesClave: ['Montacargas', 'DC-3', 'Almacén', 'Inventarios'],
    contacto: 'Depto. Talento Logístico (773-140-8892)',
    urgente: true,
    fechaCreacion: '2026-12-15'
  },
  {
    seedId: 'vac-4',
    empresa: 'Comercializadora Agrícola del Valle',
    sector: 'Agroindustria',
    ubicacionDetalle: 'Centro Tlahuelilpan',
    municipio: 'Tlahuelilpan',
    puesto: 'Auxiliar Administrativo y Atención a Clientes (Jóvenes)',
    categoria: 'Joven / Primer Empleo',
    salario: '$8,800 - $10,200 MXN mensual',
    plazas: 2,
    requisitos: 'Bachillerato concluido o recién egresado técnico/licenciatura. Manejo de Excel básico, facturación y trato amable. Nosotros capacitamos.',
    habilidadesClave: ['Atención al Cliente', 'Excel', 'Facturación', 'Ventas'],
    contacto: 'C.P. Arturo Ángeles (778-731-0944)',
    urgente: false,
    fechaCreacion: '2026-12-16'
  },
  {
    seedId: 'vac-5',
    empresa: 'Mantenimiento Electromecánico Hidalgo',
    sector: 'Industrial / Manufactura',
    ubicacionDetalle: 'Parque Industrial Atitalaquia',
    municipio: 'Atitalaquia',
    puesto: 'Técnico Electricista Industrial / Tablerista',
    categoria: 'Técnico Industrial',
    salario: '$15,000 - $18,500 MXN mensual',
    plazas: 3,
    requisitos: 'Motores trifásicos, control eléctrico, PLC básico y mantenimiento preventivo en planta.',
    habilidadesClave: ['Electricidad Industrial', 'Control Eléctrico', 'Mantenimiento', 'PLC'],
    contacto: 'Ing. Saúl Hernández (778-112-3319)',
    urgente: true,
    fechaCreacion: '2026-12-16'
  }
];

const INITIAL_CANDIDATOS = [
  {
    seedId: 'cand-1',
    nombre: 'Juan Carlos Hernández Pérez',
    municipio: 'Atitalaquia',
    telefono: '7781239845',
    categoria: 'Oficio Especializado',
    oficioProfesion: 'Soldador Pailero y Tubero',
    experienciaAnios: 8,
    disponibilidad: 'Inmediata',
    habilidades: ['Soldadura TIG', 'Pailería', 'Oxicorte', 'Lectura de Planos', 'DC-3 Alturas'],
    resumen: 'Experiencia en paros de planta en refinería, Parque Industrial Atitalaquia y montaje estructural pesado.'
  },
  {
    seedId: 'cand-2',
    nombre: 'Ing. Fernanda Gómez Cruz',
    municipio: 'Tlaxcoapan',
    telefono: '7731894420',
    categoria: 'Profesionista / Ingeniería',
    oficioProfesion: 'Ingeniera Química Industrial (UPFIM / Tec)',
    experienciaAnios: 3,
    disponibilidad: 'Inmediata',
    habilidades: ['Normas STPS', 'Seguridad e Higiene', 'Control de Calidad', 'Procesos Químicos'],
    resumen: 'Supervisora de seguridad industrial y medio ambiente con certificaciones STPS vigentes en el corredor industrial.'
  },
  {
    seedId: 'cand-3',
    nombre: 'Miguel Ángel Reyes Mendoza',
    municipio: 'Tula de Allende',
    telefono: '7732045511',
    categoria: 'Técnico Industrial',
    oficioProfesion: 'Montacarguista Certificado y Almacenista',
    experienciaAnios: 4,
    disponibilidad: 'En 1 semana',
    habilidades: ['Montacargas', 'DC-3', 'Inventarios', 'Carga y Descarga'],
    resumen: 'Manejo de montacargas gas/eléctrico, hombre sentado y patín hidráulico en centros de distribución.'
  },
  {
    seedId: 'cand-4',
    nombre: 'Citlalli Guadalupe Estrada',
    municipio: 'Tlahuelilpan',
    telefono: '7781450098',
    categoria: 'Joven / Primer Empleo',
    oficioProfesion: 'TSU en Administración / Recién Egresada',
    experienciaAnios: 1,
    disponibilidad: 'Inmediata',
    habilidades: ['Excel', 'Atención al Cliente', 'Facturación', 'Redes Sociales'],
    resumen: 'Estadías profesionales concluidas en empresa local, proactiva y con ganas de desarrollarse en la región.'
  },
  {
    seedId: 'cand-5',
    nombre: 'Pedro Antonio Bautista López',
    municipio: 'Mixquiahuala',
    telefono: '7721198732',
    categoria: 'Técnico Industrial',
    oficioProfesion: 'Técnico Electromecánico',
    experienciaAnios: 6,
    disponibilidad: 'Inmediata',
    habilidades: ['Electricidad Industrial', 'Mantenimiento', 'Motores Trifásicos', 'Control Eléctrico'],
    resumen: 'Mantenimiento preventivo y correctivo a maquinaria industrial, subestaciones y tableros de control.'
  }
];

const INITIAL_VINCULACIONES = [
  {
    seedId: 'vinc-1',
    candidatoNombre: 'Juan Carlos Hernández Pérez',
    candidatoOficio: 'Soldador Pailero y Tubero',
    candidatoMunicipio: 'Atitalaquia',
    candidatoTelefono: '7781239845',
    vacantePuesto: 'Soldador Pailero Especializado (TIG / MIG)',
    vacanteEmpresa: 'Aceros y Montajes del Mezquital S.A.',
    etapa: 'En Pruebas Técnicas',
    notas: 'Pasó filtro telefónico con RH. Citado en nave 4 del Parque Industrial para prueba de cordón de soldadura.',
    fechaActualizacion: '16 Dic 2026'
  },
  {
    seedId: 'vinc-2',
    candidatoNombre: 'Ing. Fernanda Gómez Cruz',
    candidatoOficio: 'Ingeniera Química Industrial (UPFIM / Tec)',
    candidatoMunicipio: 'Tlaxcoapan',
    candidatoTelefono: '7731894420',
    vacantePuesto: 'Ingeniero de Procesos y Seguridad (EHS)',
    vacanteEmpresa: 'Química y Derivados de Hidalgo',
    etapa: 'Entrevista Programada',
    notas: 'Perfil validado por Atitalaquia Informa. Entrevista presencial jueves 10:00 AM en Zona Industrial Bojay.',
    fechaActualizacion: '16 Dic 2026'
  },
  {
    seedId: 'vinc-3',
    candidatoNombre: 'Miguel Ángel Reyes Mendoza',
    candidatoOficio: 'Montacarguista Certificado y Almacenista',
    candidatoMunicipio: 'Tula de Allende',
    candidatoTelefono: '7732045511',
    vacantePuesto: 'Operador de Montacargas Hombre Sentado / Reach',
    vacanteEmpresa: 'Centro Logístico Corredor Tula-Tepeji',
    etapa: 'Contratado',
    notas: '¡Caso de éxito! Contratado con planta directa tras presentar DC-3 vigente. Inicia lunes.',
    fechaActualizacion: '15 Dic 2026'
  }
];

const INITIAL_EVENTOS = [
  {
    seedId: 'ev-1',
    titulo: '1ª Gran Jornada Regional de Empleo y Oficios 2027',
    tipo: 'Jornada de Empleo',
    fecha: '18 de Enero 2027 • 09:00 a 15:00 hrs',
    lugar: 'Explanada Municipal de Atitalaquia, Hgo.',
    municipio: 'Atitalaquia',
    descripcion: 'Más de 20 empresas del Parque Industrial Atitalaquia y corredor Tula-Tepeji reclutando en vivo. Habrá mesa de registro sin CV para oficios especializados.',
    organizador: 'Atitalaquia Informa + Alianza Empresarial del Valle'
  },
  {
    seedId: 'ev-2',
    titulo: 'Taller Gratuito: Arma tu Perfil Laboral y Entrevista Exitosa',
    tipo: 'Incubadora de Talento',
    fecha: '24 de Enero 2027 • 11:00 hrs',
    lugar: 'Casa de Cultura / Transmisión Facebook Live Atitalaquia Informa',
    municipio: 'Tlaxcoapan',
    descripcion: 'Dirigido a jóvenes buscando su primer empleo, técnicos y trabajadores que desean postular a empresas industriales de la región.',
    organizador: 'Área de Incubación - Atitalaquia Informa'
  },
  {
    seedId: 'ev-3',
    titulo: 'Reclutamiento Móvil: Soldadores, Electricistas y Ayudantes Generales',
    tipo: 'Reclutamiento en Campo',
    fecha: '02 de Febrero 2027 • 10:00 a 14:00 hrs',
    lugar: 'Jardín Principal de Tlahuelilpan',
    municipio: 'Tlahuelilpan',
    descripcion: 'Módulo itinerante de Atitalaquia Informa para levantar padrón de oficios del Valle del Mezquital y vincular directo con contratistas.',
    organizador: 'Área de Vinculación y Comunicación'
  }
];

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState('inicio');

  // Colecciones en estado
  const [vacantes, setVacantes] = useState(INITIAL_VACANTES);
  const [candidatos, setCandidatos] = useState(INITIAL_CANDIDATOS);
  const [vinculaciones, setVinculaciones] = useState(INITIAL_VINCULACIONES);
  const [eventos, setEventos] = useState(INITIAL_EVENTOS);

  // Notificaciones Toast (sin usar alert/confirm)
  const [toast, setToast] = useState(null);
  const showToast = (mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3800);
  };

  // Modales y selectores rápidos
  const [showVacanteModal, setShowVacanteModal] = useState(false);
  const [showCandidatoModal, setShowCandidatoModal] = useState(false);
  const [showEventoModal, setShowEventoModal] = useState(false);
  const [vincularPreseleccion, setVincularPreseleccion] = useState({ candidato: null, vacante: null });

  // ==========================================
  // 1. AUTENTICACIÓN FIREBASE (REGLA 3)
  // ==========================================
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error('Error en autenticación:', error);
      }
    };

    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // ==========================================
  // 2. SUSCRIPCIÓN A FIRESTORE Y SEMILLAS (REGLAS 1 y 2)
  // ==========================================
  useEffect(() => {
    if (!authReady || !user || !db) return;

    const vacantesRef = collection(db, 'artifacts', appId, 'public', 'data', 'vacantes');
    const candidatosRef = collection(db, 'artifacts', appId, 'public', 'data', 'candidatos');
    const vinculacionesRef = collection(db, 'artifacts', appId, 'public', 'data', 'vinculaciones');
    const eventosRef = collection(db, 'artifacts', appId, 'public', 'data', 'eventos');

    const unsubVacantes = onSnapshot(
      vacantesRef,
      async (snapshot) => {
        if (snapshot.empty) {
          // Sembrar datos iniciales con IDs deterministas para evitar duplicados
          for (const item of INITIAL_VACANTES) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'vacantes', item.seedId), item);
          }
        } else {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setVacantes(items);
        }
      },
      (err) => console.error('Error leyendo vacantes:', err)
    );

    const unsubCandidatos = onSnapshot(
      candidatosRef,
      async (snapshot) => {
        if (snapshot.empty) {
          for (const item of INITIAL_CANDIDATOS) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'candidatos', item.seedId), item);
          }
        } else {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCandidatos(items);
        }
      },
      (err) => console.error('Error leyendo candidatos:', err)
    );

    const unsubVinculaciones = onSnapshot(
      vinculacionesRef,
      async (snapshot) => {
        if (snapshot.empty) {
          for (const item of INITIAL_VINCULACIONES) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'vinculaciones', item.seedId), item);
          }
        } else {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setVinculaciones(items);
        }
      },
      (err) => console.error('Error leyendo vinculaciones:', err)
    );

    const unsubEventos = onSnapshot(
      eventosRef,
      async (snapshot) => {
        if (snapshot.empty) {
          for (const item of INITIAL_EVENTOS) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'eventos', item.seedId), item);
          }
        } else {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setEventos(items);
        }
      },
      (err) => console.error('Error leyendo eventos:', err)
    );

    return () => {
      unsubVacantes();
      unsubCandidatos();
      unsubVinculaciones();
      unsubEventos();
    };
  }, [authReady, user]);

  // ==========================================
  // OPERACIONES CRUD (CON RESPALDO LOCAL SI NO HAY DB)
  // ==========================================
  const handleAddVacante = async (nuevaVacante) => {
    const payload = {
      ...nuevaVacante,
      fechaCreacion: new Date().toISOString().split('T')[0]
    };
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'vacantes'), payload);
      } catch (e) {
        console.error(e);
      }
    } else {
      setVacantes((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
    }
    setShowVacanteModal(false);
    showToast('Alianza empresarial y vacante registrada con éxito.');
  };

  const handleAddCandidato = async (nuevoCandidato) => {
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'candidatos'), nuevoCandidato);
      } catch (e) {
        console.error(e);
      }
    } else {
      setCandidatos((prev) => [{ id: `local-${Date.now()}`, ...nuevoCandidato }, ...prev]);
    }
    setShowCandidatoModal(false);
    showToast('Perfil registrado en el Padrón de Talento del Valle del Mezquital.');
  };

  const handleCrearVinculacion = async (candidato, vacante, notasIniciales) => {
    const payload = {
      candidatoNombre: candidato.nombre,
      candidatoOficio: candidato.oficioProfesion,
      candidatoMunicipio: candidato.municipio,
      candidatoTelefono: candidato.telefono,
      vacantePuesto: vacante.puesto,
      vacanteEmpresa: vacante.empresa,
      etapa: 'Vinculado / Enviado a Empresa',
      notas: notasIniciales || 'Perfil canalizado por la mesa de vinculación de Atitalaquia Informa.',
      fechaActualizacion: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'vinculaciones'), payload);
      } catch (e) {
        console.error(e);
      }
    } else {
      setVinculaciones((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
    }
    setVincularPreseleccion({ candidato: null, vacante: null });
    showToast(`¡Vinculación creada! ${candidato.nombre} -> ${vacante.empresa}`);
  };

  const handleActualizarEtapaVinculacion = async (vinc, nuevaEtapa, nuevaNota) => {
    const docId = vinc.id || vinc.seedId;
    const payload = {
      etapa: nuevaEtapa,
      notas: nuevaNota !== undefined ? nuevaNota : vinc.notas,
      fechaActualizacion: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    if (user && db && docId) {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'vinculaciones', docId), payload);
      } catch (e) {
        console.error(e);
      }
    } else {
      setVinculaciones((prev) =>
        prev.map((item) => ((item.id || item.seedId) === docId ? { ...item, ...payload } : item))
      );
    }
    showToast(`Estado actualizado a: ${nuevaEtapa}`);
  };

  const handleEliminarVinculacion = async (vinc) => {
    const docId = vinc.id || vinc.seedId;
    if (user && db && docId) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'vinculaciones', docId));
      } catch (e) {
        console.error(e);
      }
    } else {
      setVinculaciones((prev) => prev.filter((i) => (i.id || i.seedId) !== docId));
    }
    showToast('Registro de seguimiento archivado.', 'info');
  };

  const handleAddEvento = async (nuevoEvento) => {
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'eventos'), nuevoEvento);
      } catch (e) {
        console.error(e);
      }
    } else {
      setEventos((prev) => [{ id: `local-${Date.now()}`, ...nuevoEvento }, ...prev]);
    }
    setShowEventoModal(false);
    showToast('Jornada / Comunicado publicado en la cartelera regional.');
  };

  // Métricas en tiempo real
  const metricas = useMemo(() => {
    const empresasUnicas = new Set(vacantes.map((v) => v.empresa.trim().toLowerCase())).size;
    const totalPlazas = vacantes.reduce((acc, v) => acc + (Number(v.plazas) || 1), 0);
    const contratados = vinculaciones.filter((v) => v.etapa === 'Contratado').length;
    return {
      empresasAliadas: empresasUnicas,
      vacantesActivas: vacantes.length,
      totalPlazas,
      talentoRegistrado: candidatos.length,
      procesosActivos: vinculaciones.length,
      contratados
    };
  }, [vacantes, candidatos, vinculaciones]);

  // Navegación hacia Vinculación preseleccionando candidato o vacante
  const iniciarVinculacionConCandidato = (cand) => {
    setVincularPreseleccion({ candidato: cand, vacante: null });
    setActiveTab('vinculacion');
    showToast(`Selecciona la vacante ideal para ${cand.nombre}`, 'info');
  };

  const iniciarVinculacionConVacante = (vac) => {
    setVincularPreseleccion({ candidato: null, vacante: vac });
    setActiveTab('vinculacion');
    showToast(`Selecciona al candidato ideal para ${vac.puesto}`, 'info');
  };

  const navItems = [
    { id: 'inicio', label: 'Impacto Regional', shortLabel: 'Inicio', icon: LayoutDashboard },
    { id: 'empresarial', label: '1. Área Empresarial', shortLabel: 'Empresas', icon: Building2, badge: metricas.vacantesActivas },
    { id: 'candidatos', label: '2. Área Candidatos', shortLabel: 'Talento', icon: Users, badge: metricas.talentoRegistrado },
    { id: 'vinculacion', label: '3. Área Vinculación', shortLabel: 'Vincular', icon: GitMerge, badge: metricas.procesosActivos },
    { id: 'comunicacion', label: '4. Comunicación', shortLabel: 'Difusión', icon: Megaphone }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24 md:pb-10">
      {/* NOTIFICACIÓN TOAST */}
      {toast && (
        <div className="fixed top-4 right-4 left-4 md:left-auto md:w-96 z-50 animate-fade-in">
          <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl border ${toast.tipo === 'info'
              ? 'bg-slate-900 text-white border-slate-700'
              : 'bg-teal-900 text-white border-teal-700'
            }`}>
            <CheckCircle2 className="w-5 h-5 text-teal-300 shrink-0" />
            <p className="text-sm font-medium flex-1">{toast.mensaje}</p>
            <button onClick={() => setToast(null)} className="text-slate-300 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ENCABEZADO SUPERIOR DE IDENTIDAD REGIONAL */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between py-3.5">
            {/* Logo e Identidad */}
            <div
              onClick={() => setActiveTab('inicio')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-teal-900/50 group-hover:scale-105 transition">
                <Handshake className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-base sm:text-lg text-white">
                    ATITALAQUIA INFORMA
                  </span>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    PROYECTO 2027
                  </span>
                </div>
                <p className="text-xs text-teal-300 font-medium">
                  Incubadora y Vinculación Laboral • Valle del Mezquital
                </p>
              </div>
            </div>

            {/* Acciones rápidas en Desktop */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCandidatoModal(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white transition shadow-sm"
              >
                <UserPlus className="w-4 h-4" />
                Registrar mi Perfil
              </button>
              <button
                onClick={() => setShowVacanteModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden xs:inline">Soy Empresa</span>
                <span className="xs:hidden">Publicar</span>
              </button>
            </div>
          </div>

          {/* Barra de navegación Desktop / Tablet */}
          <nav className="hidden md:flex items-center gap-1 pt-1 pb-0 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition whitespace-nowrap ${isActive
                      ? 'border-teal-400 text-teal-300 bg-slate-800/70 rounded-t-xl'
                      : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-t-xl'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={`px-2 py-0.5 text-xs rounded-full ${isActive ? 'bg-teal-500/30 text-teal-200' : 'bg-slate-700 text-slate-300'
                      }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL SEGÚN PESTAÑA */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {activeTab === 'inicio' && (
          <VistaInicio
            metricas={metricas}
            vacantes={vacantes}
            candidatos={candidatos}
            vinculaciones={vinculaciones}
            eventos={eventos}
            setActiveTab={setActiveTab}
            onOpenCandidatoModal={() => setShowCandidatoModal(true)}
            onOpenVacanteModal={() => setShowVacanteModal(true)}
            onVincularVacante={iniciarVinculacionConVacante}
          />
        )}

        {activeTab === 'empresarial' && (
          <VistaAreaEmpresarial
            vacantes={vacantes}
            onOpenVacanteModal={() => setShowVacanteModal(true)}
            onVincularVacante={iniciarVinculacionConVacante}
          />
        )}

        {activeTab === 'candidatos' && (
          <VistaAreaCandidatos
            candidatos={candidatos}
            onOpenCandidatoModal={() => setShowCandidatoModal(true)}
            onVincularCandidato={iniciarVinculacionConCandidato}
          />
        )}

        {activeTab === 'vinculacion' && (
          <VistaAreaVinculacion
            candidatos={candidatos}
            vacantes={vacantes}
            vinculaciones={vinculaciones}
            preseleccion={vincularPreseleccion}
            setPreseleccion={setVincularPreseleccion}
            onCrearVinculacion={handleCrearVinculacion}
            onActualizarEtapa={handleActualizarEtapaVinculacion}
            onEliminarVinculacion={handleEliminarVinculacion}
          />
        )}

        {activeTab === 'comunicacion' && (
          <VistaAreaComunicacion
            vacantes={vacantes}
            eventos={eventos}
            onOpenEventoModal={() => setShowEventoModal(true)}
            showToast={showToast}
          />
        )}
      </main>

      {/* NAVEGACIÓN INFERIOR MOBILE-FIRST */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-40 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div className="grid grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 relative transition ${isActive ? 'text-teal-700 font-bold' : 'text-slate-500 hover:text-slate-800'
                  }`}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-3 h-0.5 bg-teal-600 rounded-b-full" />
                )}
                <Icon className={`w-5 h-5 ${isActive ? 'text-teal-700' : 'text-slate-500'}`} />
                <span className="text-[11px] mt-1 truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODALES DE REGISTRO */}
      {showVacanteModal && (
        <ModalNuevaVacante
          onClose={() => setShowVacanteModal(false)}
          onSubmit={handleAddVacante}
        />
      )}

      {showCandidatoModal && (
        <ModalNuevoCandidato
          onClose={() => setShowCandidatoModal(false)}
          onSubmit={handleAddCandidato}
        />
      )}

      {showEventoModal && (
        <ModalNuevoEvento
          onClose={() => setShowEventoModal(false)}
          onSubmit={handleAddEvento}
        />
      )}
    </div>
  );
}

// ============================================================================
// VISTA 1: INICIO / IMPACTO REGIONAL Y LAS 4 ÁREAS ESTRATÉGICAS
// ============================================================================
function VistaInicio({
  metricas,
  vacantes,
  vinculaciones,
  eventos,
  setActiveTab,
  onOpenCandidatoModal,
  onOpenVacanteModal,
  onVincularVacante
}) {
  const areasEstrategicas = [
    {
      id: 'empresarial',
      numero: '01',
      titulo: 'Área Empresarial',
      subtitulo: 'Alianzas con la Industria y Comercio',
      descripcion: 'Establecemos alianzas con el Parque Industrial Atitalaquia, corredor Tula-Tepeji y negocios locales para identificar necesidades reales de contratación.',
      icon: Building2,
      color: 'from-slate-800 to-slate-900',
      accent: 'text-amber-600 bg-amber-50 border-amber-200',
      accion: 'Ver Empresas y Vacantes'
    },
    {
      id: 'candidatos',
      numero: '02',
      titulo: 'Área de Candidatos',
      subtitulo: 'Incubadora y Padrón Regional de Talento',
      descripcion: 'Registramos profesionistas, técnicos, jóvenes y maestros de oficios (con o sin CV tradicional) reconociendo sus habilidades y experiencia.',
      icon: Users,
      color: 'from-teal-700 to-teal-900',
      accent: 'text-teal-700 bg-teal-50 border-teal-200',
      accion: 'Explorar Padrón de Talento'
    },
    {
      id: 'vinculacion',
      numero: '03',
      titulo: 'Área de Vinculación',
      subtitulo: 'Puente Inteligente y Acompañamiento',
      descripcion: 'No solo publicamos empleos: conectamos al candidato correcto con la empresa adecuada y damos seguimiento hasta su contratación.',
      icon: GitMerge,
      color: 'from-emerald-700 to-teal-800',
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      accion: 'Ir al Motor de Vinculación'
    },
    {
      id: 'comunicacion',
      numero: '04',
      titulo: 'Área de Comunicación',
      subtitulo: 'Difusión Social y Jornadas de Empleo',
      descripcion: 'Aprovechamos el alcance comunitario de Atitalaquia Informa en Facebook y WhatsApp para difundir jornadas, talleres y atención directa.',
      icon: Megaphone,
      color: 'from-amber-600 to-amber-700',
      accent: 'text-amber-700 bg-amber-50 border-amber-200',
      accion: 'Cartelera y Difusión FB'
    }
  ];

  return (
    <div className="space-y-8">
      {/* HERO BANNER REGIONAL */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-900 text-white p-6 sm:p-10 shadow-xl border border-slate-800">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Visión 2027 • Atitalaquia y Región del Valle del Mezquital
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Más que una bolsa de empleo: somos el <span className="text-teal-300">vínculo entre el talento de nuestra gente</span> y las empresas de la región.
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Una iniciativa comunitaria impulsada por <strong className="text-white">Atitalaquia Informa</strong> junto con empresarios generadores de empleo para conectar oficios, técnicos y profesionistas de Atitalaquia, Tula, Tlahuelilpan, Tlaxcoapan, Mixquiahuala y todo el Valle del Mezquital.
          </p>

          {/* BOTONES DE ACCIÓN INMEDIATA */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={onOpenCandidatoModal}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-teal-950/40 transition"
            >
              <UserPlus className="w-4 h-4" />
              Busco Empleo (Registrar mi Perfil)
            </button>
            <button
              onClick={onOpenVacanteModal}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-950/30 transition"
            >
              <Building2 className="w-4 h-4" />
              Soy Empresa (Sumar Alianza / Vacante)
            </button>
            <button
              onClick={() => setActiveTab('empresarial')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 transition"
            >
              Explorar Vacantes ({vacantes.length})
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* INDICADORES DE IMPACTO EN TIEMPO REAL */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Empresas Aliadas</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">{metricas.empresasAliadas}</p>
          <p className="text-xs text-slate-500 mt-1">Industria y negocios locales</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Talento Registrado</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">{metricas.talentoRegistrado}</p>
          <p className="text-xs text-slate-500 mt-1">Oficios, técnicos y profesionistas</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Plazas Disponibles</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">{metricas.totalPlazas}</p>
          <p className="text-xs text-slate-500 mt-1">En {metricas.vacantesActivas} convocatorias activas</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Vinculaciones</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2">
            {metricas.procesosActivos}
            <span className="text-sm font-semibold text-slate-500 ml-1.5">({metricas.contratados} contratados)</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Seguimiento activo de selección</p>
        </div>
      </section>

      {/* LAS 4 ÁREAS ESTRATÉGICAS DEL PROYECTO */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Nuestras 4 Áreas Estratégicas de Operación
            </h2>
            <p className="text-sm text-slate-600">
              Modelo integral de incubación y enlace productivo para el Valle del Mezquital
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {areasEstrategicas.map((area) => {
            const Icon = area.icon;
            return (
              <div
                key={area.id}
                onClick={() => setActiveTab(area.id)}
                className="group bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-teal-400 transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${area.color} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-slate-400 uppercase">
                      EJE {area.numero}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-4 group-hover:text-teal-700 transition">
                    {area.titulo}
                  </h3>
                  <p className="text-xs font-semibold text-teal-700 mt-0.5">{area.subtitulo}</p>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {area.descripcion}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-800 group-hover:text-teal-700">
                  <span>{area.accion}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* VISTA RÁPIDA: ÚLTIMAS OPORTUNIDADES Y PRÓXIMA JORNADA */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vacantes urgentes */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Oportunidades Destacadas en la Región</h3>
              <p className="text-xs text-slate-500">Empresas con contratación activa esta semana</p>
            </div>
            <button
              onClick={() => setActiveTab('empresarial')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
            >
              Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {vacantes.slice(0, 3).map((vac) => (
              <div key={vac.id || vac.seedId} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{vac.puesto}</span>
                    {vac.urgente && (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-amber-100 text-amber-800">
                        Urgente
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    {vac.empresa} • <span className="text-teal-700 font-semibold">{vac.municipio}</span>
                  </p>
                  <p className="text-xs text-slate-500">{vac.salario} • {vac.plazas} plaza(s)</p>
                </div>
                <button
                  onClick={() => onVincularVacante(vac)}
                  className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs transition shrink-0"
                >
                  <GitMerge className="w-3.5 h-3.5" />
                  Vincular Talento
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Próxima Jornada Regional */}
        <div className="bg-gradient-to-b from-teal-900 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col justify-between">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950">
              <Calendar className="w-3.5 h-3.5" />
              Próxima Jornada Regional
            </span>
            {eventos[0] ? (
              <>
                <h3 className="text-lg font-extrabold leading-snug">{eventos[0].titulo}</h3>
                <p className="text-xs text-teal-200 font-medium">{eventos[0].fecha}</p>
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  {eventos[0].lugar}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {eventos[0].descripcion}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-300">Consulta las próximas jornadas municipales.</p>
            )}
          </div>

          <button
            onClick={() => setActiveTab('comunicacion')}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition flex items-center justify-center gap-2"
          >
            <Megaphone className="w-4 h-4 text-amber-400" />
            Ver Cartelera y Difusión Facebook
          </button>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// VISTA 2: ÁREA EMPRESARIAL (ALIANZAS Y VACANTES)
// ============================================================================
function VistaAreaEmpresarial({ vacantes, onOpenVacanteModal, onVincularVacante }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroMunicipio, setFiltroMunicipio] = useState('Todos');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');

  const vacantesFiltradas = useMemo(() => {
    return vacantes.filter((v) => {
      const texto = `${v.puesto} ${v.empresa} ${v.sector} ${v.requisitos}`.toLowerCase();
      const coincideTexto = texto.includes(busqueda.toLowerCase());
      const coincideMun = filtroMunicipio === 'Todos' || v.municipio === filtroMunicipio;
      const coincideCat = filtroCategoria === 'Todas' || v.categoria === filtroCategoria;
      return coincideTexto && coincideMun && coincideCat;
    });
  }, [vacantes, busqueda, filtroMunicipio, filtroCategoria]);

  return (
    <div className="space-y-6">
      {/* Encabezado de Área */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
            Eje Estratégico 01 • Sector Productivo
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Área Empresarial: Alianzas y Vacantes Regionales
          </h2>
          <p className="text-sm text-slate-600">
            Conectamos con empresas del Parque Industrial Atitalaquia, corredor Tula-Tepeji, comercios y contratistas del Valle del Mezquital.
          </p>
        </div>
        <button
          onClick={onOpenVacanteModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-sm transition shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Registrar Empresa / Vacante
        </button>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar puesto, empresa, oficio..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <select
          value={filtroMunicipio}
          onChange={(e) => setFiltroMunicipio(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="Todos">Todos los municipios del Valle</option>
          {MUNICIPIOS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="Todas">Todos los niveles / perfiles</option>
          {CATEGORIAS_TALENTO.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Listado de Vacantes */}
      {vacantesFiltradas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-slate-700">No se encontraron vacantes con esos filtros</p>
          <p className="text-xs text-slate-500">Prueba cambiando el municipio o registra una nueva necesidad empresarial.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vacantesFiltradas.map((vac) => (
            <div
              key={vac.id || vac.seedId}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-teal-400 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                      {vac.sector}
                    </span>
                    {vac.urgente && (
                      <span className="ml-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                        Contratación Prioritaria
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-100">
                    {vac.plazas} {Number(vac.plazas) === 1 ? 'plaza' : 'plazas'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{vac.puesto}</h3>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                    {vac.empresa}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    {vac.municipio} {vac.ubicacionDetalle ? `(${vac.ubicacionDetalle})` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 font-medium">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    {vac.categoria}
                  </span>
                </div>

                <p className="text-sm font-bold text-emerald-700 bg-emerald-50/70 px-3 py-1.5 rounded-xl inline-block">
                  {vac.salario}
                </p>

                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Perfil requerido:</strong> {vac.requisitos}
                </p>

                {Array.isArray(vac.habilidadesClave) && vac.habilidadesClave.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {vac.habilidadesClave.map((hab, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 text-[11px] font-semibold"
                      >
                        #{hab}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-slate-500 truncate">
                  Enlace: <strong className="text-slate-700">{vac.contacto}</strong>
                </span>
                <button
                  onClick={() => onVincularVacante(vac)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-teal-700 text-white text-xs font-bold transition shrink-0"
                >
                  <GitMerge className="w-3.5 h-3.5" />
                  Vincular Candidato
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VISTA 3: ÁREA DE CANDIDATOS (INCUBADORA Y PADRÓN DE TALENTO)
// ============================================================================
function VistaAreaCandidatos({ candidatos, onOpenCandidatoModal, onVincularCandidato }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [filtroMunicipio, setFiltroMunicipio] = useState('Todos');

  const candidatosFiltrados = useMemo(() => {
    return candidatos.filter((c) => {
      const habs = Array.isArray(c.habilidades) ? c.habilidades.join(' ') : '';
      const texto = `${c.nombre} ${c.oficioProfesion} ${habs} ${c.resumen}`.toLowerCase();
      const coincideTexto = texto.includes(busqueda.toLowerCase());
      const coincideCat = filtroCategoria === 'Todas' || c.categoria === filtroCategoria;
      const coincideMun = filtroMunicipio === 'Todos' || c.municipio === filtroMunicipio;
      return coincideTexto && coincideCat && coincideMun;
    });
  }, [candidatos, busqueda, filtroCategoria, filtroMunicipio]);

  const getIconoCategoria = (cat) => {
    if (cat.includes('Oficio')) return Wrench;
    if (cat.includes('Técnico')) return HardHat;
    if (cat.includes('Profesionista')) return GraduationCap;
    return Sparkles;
  };

  return (
    <div className="space-y-6">
      {/* Encabezado de Área */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            Eje Estratégico 02 • Incubadora Regional
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Área de Candidatos: Padrón de Talento del Valle del Mezquital
          </h2>
          <p className="text-sm text-slate-600">
            Registro incluyente pensado tanto para ingenieros y profesionistas como para maestros de oficios especializados sin necesidad de CV tradicional.
          </p>
        </div>
        <button
          onClick={onOpenCandidatoModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm shadow-sm transition shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Registrar Talento / Perfil
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar oficio, habilidad (ej. Soldador, STPS)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="Todas">Todas las categorías de talento</option>
          {CATEGORIAS_TALENTO.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={filtroMunicipio}
          onChange={(e) => setFiltroMunicipio(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="Todos">Todos los municipios</option>
          {MUNICIPIOS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Tarjetas de Talento */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {candidatosFiltrados.map((cand) => {
          const CatIcon = getIconoCategoria(cand.categoria);
          return (
            <div
              key={cand.id || cand.seedId}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-teal-400 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200/60">
                    <CatIcon className="w-3.5 h-3.5" />
                    {cand.categoria}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Disp. {cand.disponibilidad}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{cand.nombre}</h3>
                  <p className="text-sm font-bold text-teal-700 mt-0.5">{cand.oficioProfesion}</p>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {cand.municipio}
                  </span>
                  <span>•</span>
                  <span className="font-semibold text-slate-700">
                    {cand.experienciaAnios} {Number(cand.experienciaAnios) === 1 ? 'año' : 'años'} exp.
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {cand.resumen}
                </p>

                {Array.isArray(cand.habilidades) && (
                  <div className="flex flex-wrap gap-1.5">
                    {cand.habilidades.map((h, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  {cand.telefono}
                </span>
                <button
                  onClick={() => onVincularCandidato(cand)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
                >
                  <GitMerge className="w-3.5 h-3.5" />
                  Vincular a Vacante
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// VISTA 4: ÁREA DE VINCULACIÓN (MOTOR DE MATCHING Y SEGUIMIENTO CRM/ATS)
// ============================================================================
function VistaAreaVinculacion({
  candidatos,
  vacantes,
  vinculaciones,
  preseleccion,
  setPreseleccion,
  onCrearVinculacion,
  onActualizarEtapa,
  onEliminarVinculacion
}) {
  const [candIdSel, setCandIdSel] = useState(
    preseleccion.candidato ? (preseleccion.candidato.id || preseleccion.candidato.seedId) : ''
  );
  const [vacIdSel, setVacIdSel] = useState(
    preseleccion.vacante ? (preseleccion.vacante.id || preseleccion.vacante.seedId) : ''
  );
  const [notasIniciales, setNotasIniciales] = useState('');
  const [filtroEtapa, setFiltroEtapa] = useState('Todas');
  const [editandoNotaId, setEditandoNotaId] = useState(null);
  const [textoNotaTemp, setTextoNotaTemp] = useState('');

  useEffect(() => {
    if (preseleccion.candidato) {
      setCandIdSel(preseleccion.candidato.id || preseleccion.candidato.seedId);
    }
    if (preseleccion.vacante) {
      setVacIdSel(preseleccion.vacante.id || preseleccion.vacante.seedId);
    }
  }, [preseleccion]);

  const candidatoObj = useMemo(
    () => candidatos.find((c) => (c.id || c.seedId) === candIdSel) || null,
    [candidatos, candIdSel]
  );

  const vacanteObj = useMemo(
    () => vacantes.find((v) => (v.id || v.seedId) === vacIdSel) || null,
    [vacantes, vacIdSel]
  );

  // Motor de sugerencias inteligentes de coincidencia (Matching Regional)
  const sugerenciasCoincidencia = useMemo(() => {
    const pares = [];
    candidatos.forEach((cand) => {
      vacantes.forEach((vac) => {
        let puntaje = 0;
        const razones = [];

        if (cand.categoria === vac.categoria) {
          puntaje += 40;
          razones.push('Misma categoría');
        }
        if (cand.municipio === vac.municipio) {
          puntaje += 25;
          razones.push(`Cercanía (${cand.municipio})`);
        }
        const habsCand = (cand.habilidades || []).map((h) => h.toLowerCase());
        const habsVac = (vac.habilidadesClave || []).map((h) => h.toLowerCase());
        const comunes = habsCand.filter((h) =>
          habsVac.some((hv) => hv.includes(h) || h.includes(hv))
        );
        if (comunes.length > 0) {
          puntaje += comunes.length * 20;
          razones.push(`${comunes.length} habilidad(es) clave`);
        }

        // Evitar sugerir los que ya están vinculados
        const yaVinculado = vinculaciones.some(
          (v) => v.candidatoNombre === cand.nombre && v.vacantePuesto === vac.puesto
        );

        if (puntaje >= 55 && !yaVinculado) {
          pares.push({
            cand,
            vac,
            puntaje: Math.min(puntaje, 98),
            razones
          });
        }
      });
    });
    return pares.sort((a, b) => b.puntaje - a.puntaje).slice(0, 3);
  }, [candidatos, vacantes, vinculaciones]);

  const handleSubmitEnlace = (e) => {
    e.preventDefault();
    if (!candidatoObj || !vacanteObj) return;
    onCrearVinculacion(candidatoObj, vacanteObj, notasIniciales);
    setCandIdSel('');
    setVacIdSel('');
    setNotasIniciales('');
  };

  const vinculacionesFiltradas = useMemo(() => {
    if (filtroEtapa === 'Todas') return vinculaciones;
    return vinculaciones.filter((v) => v.etapa === filtroEtapa);
  }, [vinculaciones, filtroEtapa]);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
          Eje Estratégico 03 • Corazón de la Plataforma
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
          Área de Vinculación y Seguimiento de Selección
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Conectamos el talento registrado con la vacante adecuada y acompañamos todo el proceso hasta lograr la contratación.
        </p>
      </div>

      {/* PANEL DE ENLACE Y SUGERENCIAS INTELIGENTES */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Formulario para crear nueva vinculación */}
        <form
          onSubmit={handleSubmitEnlace}
          className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <GitMerge className="w-5 h-5 text-teal-600" />
              Conectar Candidato con Oportunidad Laboral
            </h3>
            {(candIdSel || vacIdSel) && (
              <button
                type="button"
                onClick={() => {
                  setCandIdSel('');
                  setVacIdSel('');
                  setPreseleccion({ candidato: null, vacante: null });
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                Limpiar selección
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                1. Seleccionar Talento del Padrón
              </label>
              <select
                required
                value={candIdSel}
                onChange={(e) => setCandIdSel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">-- Elegir candidato --</option>
                {candidatos.map((c) => {
                  const cid = c.id || c.seedId;
                  return (
                    <option key={cid} value={cid}>
                      {c.nombre} — {c.oficioProfesion} ({c.municipio})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                2. Seleccionar Vacante Empresarial
              </label>
              <select
                required
                value={vacIdSel}
                onChange={(e) => setVacIdSel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">-- Elegir vacante activa --</option>
                {vacantes.map((v) => {
                  const vid = v.id || v.seedId;
                  return (
                    <option key={vid} value={vid}>
                      {v.puesto} — {v.empresa} ({v.municipio})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Notas de presentación / acompañamiento (Opcional)
            </label>
            <input
              type="text"
              value={notasIniciales}
              onChange={(e) => setNotasIniciales(e.target.value)}
              placeholder="Ej. Se validaron referencias y disponibilidad para entrevista en Parque Industrial..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <button
            type="submit"
            disabled={!candIdSel || !vacIdSel}
            className="w-full py-3 px-5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-sm"
          >
            <Send className="w-4 h-4" />
            Iniciar Proceso de Vinculación y Enviar Perfil
          </button>
        </form>

        {/* Sugerencias automáticas de Matching */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-sm sm:text-base">
              Coincidencias Sugeridas en la Región
            </h3>
          </div>
          <p className="text-xs text-slate-300">
            Detectadas automáticamente por oficio, habilidades clave y municipio:
          </p>

          {sugerenciasCoincidencia.length === 0 ? (
            <div className="bg-white/5 rounded-xl p-4 text-xs text-slate-300">
              Todos los perfiles con alta coincidencia actual ya se encuentran en seguimiento activo.
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              {sugerenciasCoincidencia.map((sug, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 border border-white/10 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-teal-300">
                      {sug.puntaje}% afinidad • {sug.razones.join(' + ')}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white">
                    {sug.cand.nombre} <span className="text-slate-300 font-normal">({sug.cand.oficioProfesion})</span>
                  </p>
                  <p className="text-xs text-amber-300 font-medium">
                    ↳ {sug.vac.puesto} • {sug.vac.empresa}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCandIdSel(sug.cand.id || sug.cand.seedId);
                      setVacIdSel(sug.vac.id || sug.vac.seedId);
                    }}
                    className="w-full mt-1 py-1.5 px-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition"
                  >
                    Cargar esta coincidencia
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* TABLERO DE SEGUIMIENTO DE PROCESOS DE SELECCIÓN */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">
              Tablero de Seguimiento de Procesos ({vinculacionesFiltradas.length})
            </h3>
            <p className="text-xs text-slate-500">
              Actualiza la etapa de cada candidato en tiempo real conforme avanza con la empresa
            </p>
          </div>

          {/* Filtro por Etapa */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setFiltroEtapa('Todas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${filtroEtapa === 'Todas'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              Todas ({vinculaciones.length})
            </button>
            {ETAPAS_VINCULACION.map((et) => (
              <button
                key={et.id}
                onClick={() => setFiltroEtapa(et.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${filtroEtapa === et.id
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {et.id.split('/')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Vinculaciones */}
        <div className="space-y-3">
          {vinculacionesFiltradas.map((vinc) => {
            const vid = vinc.id || vinc.seedId;
            const etapaMeta = ETAPAS_VINCULACION.find((e) => e.id === vinc.etapa) || ETAPAS_VINCULACION[0];
            const estaEditandoNota = editandoNotaId === vid;

            return (
              <div
                key={vid}
                className="rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-slate-300 transition bg-slate-50/40 space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Info Candidato <-> Empresa */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${etapaMeta.color}`}>
                        <span className={`w-2 h-2 rounded-full ${etapaMeta.dot}`} />
                        {vinc.etapa}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        Actualizado: {vinc.fechaActualizacion}
                      </span>
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <span className="font-extrabold text-slate-900 text-base">
                        {vinc.candidatoNombre}
                      </span>
                      <span className="text-xs text-slate-500">({vinc.candidatoOficio})</span>
                      <ArrowRight className="hidden sm:inline w-4 h-4 text-teal-600 shrink-0" />
                      <span className="font-bold text-teal-800 text-sm">
                        {vinc.vacantePuesto} — {vinc.vacanteEmpresa}
                      </span>
                    </div>
                  </div>

                  {/* Selector de cambio de etapa en tiempo real */}
                  <div className="flex items-center gap-2">
                    <select
                      value={vinc.etapa}
                      onChange={(e) => onActualizarEtapa(vinc, e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      {ETAPAS_VINCULACION.map((et) => (
                        <option key={et.id} value={et.id}>
                          Cambiar a: {et.id}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => onEliminarVinculacion(vinc)}
                      title="Archivar seguimiento"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Bitácora / Notas de acompañamiento */}
                <div className="bg-white rounded-xl p-3 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  {estaEditandoNota ? (
                    <div className="flex-1 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={textoNotaTemp}
                        onChange={(e) => setTextoNotaTemp(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-teal-300 text-xs focus:outline-none"
                      />
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            onActualizarEtapa(vinc, vinc.etapa, textoNotaTemp);
                            setEditandoNotaId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold"
                        >
                          Guardar
                        </button>
                        <button
                          onClick={() => setEditandoNotaId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-slate-600">
                        <strong className="text-slate-800">Seguimiento:</strong> {vinc.notas}
                      </p>
                      <button
                        onClick={() => {
                          setEditandoNotaId(vid);
                          setTextoNotaTemp(vinc.notas || '');
                        }}
                        className="text-xs font-bold text-teal-700 hover:text-teal-900 shrink-0 self-end sm:self-center"
                      >
                        Editar nota
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VISTA 5: ÁREA DE COMUNICACIÓN (DIFUSIÓN EN FACEBOOK, JORNADAS Y ATENCIÓN)
// ============================================================================
function VistaAreaComunicacion({ vacantes, eventos, onOpenEventoModal, showToast }) {
  const [tipoFicha, setTipoFicha] = useState('vacante');
  const [itemSeleccionadoId, setItemSeleccionadoId] = useState('');
  const [copiado, setCopiado] = useState(false);

  // Seleccionar primer elemento por defecto
  useEffect(() => {
    if (tipoFicha === 'vacante' && vacantes.length > 0) {
      setItemSeleccionadoId(vacantes[0].id || vacantes[0].seedId);
    } else if (tipoFicha === 'evento' && eventos.length > 0) {
      setItemSeleccionadoId(eventos[0].id || eventos[0].seedId);
    }
  }, [tipoFicha, vacantes, eventos]);

  const textoGeneradoFacebook = useMemo(() => {
    if (tipoFicha === 'vacante') {
      const v = vacantes.find((item) => (item.id || item.seedId) === itemSeleccionadoId) || vacantes[0];
      if (!v) return '';
      return `📢 ¡OPORTUNIDAD LABORAL EN EL VALLE DEL MEZQUITAL! 🤝
#AtitalaquiaInforma | Vinculación Laboral Regional 2027

🏢 Empresa Aliada: ${v.empresa} (${v.sector})
📍 Ubicación: ${v.municipio}, Hgo. ${v.ubicacionDetalle ? `— ${v.ubicacionDetalle}` : ''}
👷‍♂️ Puesto requerido: ${v.puesto.toUpperCase()}
🎯 Perfil: ${v.categoria} (${v.plazas} plaza${Number(v.plazas) > 1 ? 's' : ''})
💰 Sueldo / Ofrecimiento: ${v.salario}

📋 Requisitos principales:
${v.requisitos}

✅ ¿Te interesa o conoces a alguien de la región con este oficio o perfil?
Regístrate en nuestra Plataforma de Talento de Atitalaquia Informa o comunícate con nuestra Mesa de Vinculación: ${v.contacto}

¡Construyendo puentes entre el talento de nuestra gente y las empresas de nuestra tierra! 🌵⚙️
#EmpleoAtitalaquia #ValleDelMezquital #TalentoRegional #AtitalaquiaInforma`;
    } else {
      const ev = eventos.find((item) => (item.id || item.seedId) === itemSeleccionadoId) || eventos[0];
      if (!ev) return '';
      return `📣 ¡ATENCIÓN COMUNIDAD DE ATITALAQUIA Y VALLE DEL MEZQUITAL! 🌟
Atitalaquia Informa te invita a participar:

📌 ${ev.titulo.toUpperCase()}
🗓️ Fecha y hora: ${ev.fecha}
📍 Sede: ${ev.lugar} (${ev.municipio}, Hgo.)

📝 Detalles:
${ev.descripcion}

Organiza: ${ev.organizador}
¡Pasa la voz, etiqueta a quien busque una oportunidad y sigamos impulsando el empleo en nuestra región! 🤝💼
#AtitalaquiaInforma #JornadaDeEmpleo #ValleDelMezquital2027`;
    }
  }, [tipoFicha, itemSeleccionadoId, vacantes, eventos]);

  const copiarFichaPortapapeles = () => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = textoGeneradoFacebook;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiado(true);
      showToast('¡Publicación lista! Copiada para pegar en Facebook o WhatsApp.');
      setTimeout(() => setCopiado(false), 2500);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
            Eje Estratégico 04 • Difusión Comunitaria y Atención
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Área de Comunicación: Jornadas y Difusión Atitalaquia Informa
          </h2>
          <p className="text-sm text-slate-600">
            Difundimos jornadas municipales, talleres de incubación y generamos fichas listas para publicar en la página de Facebook de Atitalaquia Informa.
          </p>
        </div>
        <button
          onClick={onOpenEventoModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition shrink-0"
        >
          <Calendar className="w-4 h-4 text-amber-400" />
          Publicar Jornada / Evento
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CARTELERA DE JORNADAS DE EMPLEO E INCUBACIÓN */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-teal-600" />
            Cartelera de Jornadas de Empleo y Talleres Regionales
          </h3>

          <div className="space-y-3">
            {eventos.map((ev) => (
              <div
                key={ev.id || ev.seedId}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                    {ev.tipo}
                  </span>
                  <span className="text-xs font-bold text-teal-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {ev.municipio}
                  </span>
                </div>

                <h4 className="text-base sm:text-lg font-extrabold text-slate-900">{ev.titulo}</h4>

                <div className="text-xs font-semibold text-slate-600 space-y-1">
                  <p>🗓️ {ev.fecha}</p>
                  <p>📍 {ev.lugar}</p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                  {ev.descripcion}
                </p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Convoca: <strong className="text-slate-700">{ev.organizador}</strong></span>
                  <button
                    onClick={() => {
                      setTipoFicha('evento');
                      setItemSeleccionadoId(ev.id || ev.seedId);
                    }}
                    className="text-teal-700 hover:text-teal-900 font-bold inline-flex items-center gap-1"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Generar post FB
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GENERADOR DE FICHA PARA FACEBOOK / WHATSAPP + MESA DE ATENCIÓN */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-base">
                f
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Generador de Post para Facebook / WhatsApp
                </h3>
                <p className="text-xs text-slate-500">
                  Formato oficial de difusión para Atitalaquia Informa
                </p>
              </div>
            </div>

            {/* Selector Vacante o Jornada */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setTipoFicha('vacante')}
                className={`py-2 rounded-lg text-xs font-bold transition ${tipoFicha === 'vacante' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
              >
                Difundir Vacante
              </button>
              <button
                type="button"
                onClick={() => setTipoFicha('evento')}
                className={`py-2 rounded-lg text-xs font-bold transition ${tipoFicha === 'evento' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
              >
                Difundir Jornada
              </button>
            </div>

            <select
              value={itemSeleccionadoId}
              onChange={(e) => setItemSeleccionadoId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {tipoFicha === 'vacante'
                ? vacantes.map((v) => (
                  <option key={v.id || v.seedId} value={v.id || v.seedId}>
                    {v.puesto} — {v.empresa}
                  </option>
                ))
                : eventos.map((ev) => (
                  <option key={ev.id || ev.seedId} value={ev.id || ev.seedId}>
                    {ev.titulo}
                  </option>
                ))}
            </select>

            <textarea
              readOnly
              rows={11}
              value={textoGeneradoFacebook}
              className="w-full p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono leading-relaxed focus:outline-none"
            />

            <button
              onClick={copiarFichaPortapapeles}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-sm"
            >
              {copiado ? (
                <>
                  <Check className="w-4 h-4" />
                  ¡Texto Copiado al Portapapeles!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar Texto para Publicar en Atitalaquia Informa
                </>
              )}
            </button>
          </div>

          {/* Mesa de Atención Ciudadana y Empresarial */}
          <div className="bg-gradient-to-br from-teal-800 to-slate-900 text-white rounded-2xl p-5 shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-teal-300" />
              <h4 className="font-extrabold text-base">Mesa de Atención Directa</h4>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              ¿Necesitas apoyo para llenar tu perfil si no cuentas con correo o CV, o eres empresario de la región buscando una reunión de alianza?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                onClick={() =>
                  showToast('Canal de atención a Aspirantes: Inbox oficial Atitalaquia Informa / Módulo Municipal.', 'info')
                }
                className="py-2.5 px-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition text-center"
              >
                Atención a Aspirantes
              </button>
              <button
                onClick={() =>
                  showToast('Enlace Empresarial Valle del Mezquital: Agenda desayuno o visita a planta.', 'info')
                }
                className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition text-center"
              >
                Enlace Empresarial
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODALES DE FORMULARIOS (ACCESIBLES Y RESPONSIVOS)
// ============================================================================
function ModalNuevaVacante({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    empresa: '',
    sector: SECTORES_EMPRESA[0],
    municipio: 'Atitalaquia',
    ubicacionDetalle: '',
    puesto: '',
    categoria: CATEGORIAS_TALENTO[0],
    salario: '',
    plazas: 1,
    requisitos: '',
    habilidadesInput: '',
    contacto: '',
    urgente: false
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const habilidadesClave = form.habilidadesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSubmit({
      empresa: form.empresa,
      sector: form.sector,
      municipio: form.municipio,
      ubicacionDetalle: form.ubicacionDetalle,
      puesto: form.puesto,
      categoria: form.categoria,
      salario: form.salario || 'Sueldo competitivo según aptitudes',
      plazas: Number(form.plazas) || 1,
      requisitos: form.requisitos,
      habilidadesClave,
      contacto: form.contacto,
      urgente: form.urgente
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl border border-slate-200 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-extrabold uppercase text-amber-600">Área Empresarial</span>
            <h3 className="text-lg font-extrabold text-slate-900">Registrar Empresa Aliada / Vacante</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nombre de la Empresa o Negocio *</label>
              <input
                required
                type="text"
                placeholder="Ej. Industrial del Mezquital S.A."
                value={form.empresa}
                onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Sector Productivo *</label>
              <select
                value={form.sector}
                onChange={(e) => setForm({ ...form, sector: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {SECTORES_EMPRESA.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Municipio *</label>
              <select
                value={form.municipio}
                onChange={(e) => setForm({ ...form, municipio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {MUNICIPIOS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Zona / Parque / Colonia</label>
              <input
                type="text"
                placeholder="Ej. Parque Industrial Atitalaquia"
                value={form.ubicacionDetalle}
                onChange={(e) => setForm({ ...form, ubicacionDetalle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Puesto o Necesidad de Contratación *</label>
            <input
              required
              type="text"
              placeholder="Ej. Técnico Mecánico / Ayudante General / Contador"
              value={form.puesto}
              onChange={(e) => setForm({ ...form, puesto: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Perfil *</label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CATEGORIAS_TALENTO.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Rango Salarial *</label>
              <input
                required
                type="text"
                placeholder="Ej. $14,000 - $17,000 mes"
                value={form.salario}
                onChange={(e) => setForm({ ...form, salario: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Núm. Plazas</label>
              <input
                type="number"
                min="1"
                value={form.plazas}
                onChange={(e) => setForm({ ...form, plazas: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Requisitos y Actividades Principales *</label>
            <textarea
              required
              rows={2}
              placeholder="Describe experiencia necesaria, turnos o prestaciones..."
              value={form.requisitos}
              onChange={(e) => setForm({ ...form, requisitos: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Habilidades Clave (separadas por coma)</label>
              <input
                type="text"
                placeholder="Soldadura, DC-3, Excel..."
                value={form.habilidadesInput}
                onChange={(e) => setForm({ ...form, habilidadesInput: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contacto de RH / Teléfono *</label>
              <input
                required
                type="text"
                placeholder="Nombre y WhatsApp"
                value={form.contacto}
                onChange={(e) => setForm({ ...form, contacto: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.urgente}
              onChange={(e) => setForm({ ...form, urgente: e.target.checked })}
              className="rounded text-amber-600"
            />
            Marcar como contratación prioritaria / urgente
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-sm"
            >
              Publicar Vacante Regional
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ModalNuevoCandidato({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    nombre: '',
    municipio: 'Atitalaquia',
    telefono: '',
    categoria: CATEGORIAS_TALENTO[0],
    oficioProfesion: '',
    experienciaAnios: 2,
    disponibilidad: 'Inmediata',
    habilidadesInput: '',
    resumen: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const habilidades = form.habilidadesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSubmit({
      nombre: form.nombre,
      municipio: form.municipio,
      telefono: form.telefono,
      categoria: form.categoria,
      oficioProfesion: form.oficioProfesion,
      experienciaAnios: Number(form.experienciaAnios) || 0,
      disponibilidad: form.disponibilidad,
      habilidades: habilidades.length > 0 ? habilidades : [form.oficioProfesion],
      resumen: form.resumen || 'Registrado en padrón de talento regional de Atitalaquia Informa.'
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl border border-slate-200 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-extrabold uppercase text-teal-700">Área de Candidatos • Sin CV Complicado</span>
            <h3 className="text-lg font-extrabold text-slate-900">Registrar mi Perfil en el Padrón de Talento</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Completo *</label>
              <input
                required
                type="text"
                placeholder="Tu nombre y apellidos"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono / WhatsApp *</label>
              <input
                required
                type="text"
                placeholder="Ej. 778 123 4567"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Municipio donde vives *</label>
              <select
                value={form.municipio}
                onChange={(e) => setForm({ ...form, municipio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {MUNICIPIOS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Categoría Principal *</label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CATEGORIAS_TALENTO.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Oficio, Técnica o Profesión Principal *</label>
            <input
              required
              type="text"
              placeholder="Ej. Soldador Pailero, Chofer Torton, Ing. Industrial, Ventas..."
              value={form.oficioProfesion}
              onChange={(e) => setForm({ ...form, oficioProfesion: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Años de experiencia</label>
              <input
                type="number"
                min="0"
                value={form.experienciaAnios}
                onChange={(e) => setForm({ ...form, experienciaAnios: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Disponibilidad</label>
              <select
                value={form.disponibilidad}
                onChange={(e) => setForm({ ...form, disponibilidad: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Inmediata">Inmediata</option>
                <option value="En 1 semana">En 1 semana</option>
                <option value="Medio tiempo / Fines">Medio tiempo / Turnos</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ¿Qué sabes hacer bien? (Habilidades o certificaciones separadas por coma)
            </label>
            <input
              type="text"
              placeholder="Ej. Montacargas, DC-3, Albañilería, Excel, Ventas..."
              value={form.habilidadesInput}
              onChange={(e) => setForm({ ...form, habilidadesInput: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Cuéntanos brevemente tu experiencia *</label>
            <textarea
              required
              rows={2}
              placeholder="Ej. He trabajado 5 años en mantenimiento de plantas en Atitalaquia y Tula..."
              value={form.resumen}
              onChange={(e) => setForm({ ...form, resumen: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-sm"
            >
              Guardar mi Perfil en Atitalaquia Informa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ModalNuevoEvento({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    titulo: '',
    tipo: 'Jornada de Empleo',
    fecha: '',
    lugar: '',
    municipio: 'Atitalaquia',
    descripcion: '',
    organizador: 'Atitalaquia Informa'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-extrabold uppercase text-amber-600">Área de Comunicación</span>
            <h3 className="text-lg font-extrabold text-slate-900">Publicar Nueva Jornada o Taller</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Título del Evento o Comunicado *</label>
            <input
              required
              type="text"
              placeholder="Ej. Jornada de Reclutamiento Parque Industrial"
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tipo *</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Jornada de Empleo">Jornada de Empleo</option>
                <option value="Incubadora de Talento">Incubadora / Taller</option>
                <option value="Reclutamiento en Campo">Reclutamiento Móvil</option>
                <option value="Comunicado Oficial">Comunicado Regional</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Municipio Sede *</label>
              <select
                value={form.municipio}
                onChange={(e) => setForm({ ...form, municipio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {MUNICIPIOS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fecha y Horario *</label>
              <input
                required
                type="text"
                placeholder="Ej. 15 Feb 2027 • 10:00 hrs"
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Lugar Exacto *</label>
              <input
                required
                type="text"
                placeholder="Ej. Auditorio Municipal"
                value={form.lugar}
                onChange={(e) => setForm({ ...form, lugar: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Descripción e Invitación *</label>
            <textarea
              required
              rows={3}
              placeholder="Indica qué empresas asisten o qué documentos llevar..."
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
            >
              Publicar en Cartelera
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}