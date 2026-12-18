/** @jsxImportSource preact */
import { useState, useEffect } from 'preact/hooks';
let solicitante;

// Feriados fijos del Perú (MM-DD)
const FERIADOS_FIJOS = [
  '01-01', // Año Nuevo
  '05-01', // Día del Trabajo
  '06-07', // Día de la Bandera / Batalla de Arica
  '06-29', // San Pedro y San Pablo
  '07-23', // Día de la Fuerza Aérea
  '07-28', // Fiestas Patrias
  '07-29', // Fiestas Patrias
  '08-06', // Batalla de Junín
  '08-30', // Santa Rosa de Lima
  '10-08', // Combate de Angamos
  '11-01', // Todos los Santos
  '12-08', // Inmaculada Concepción
  '12-09', // Batalla de Ayacucho
  '12-25'  // Navidad
];

// Días no laborables o feriados extra decretados por el gobierno (YYYY-MM-DD)
const FERIADOS_EXTRA = [
  // '2026-12-31',
];

// Domingo de Pascua (algoritmo de Meeus/Jones/Butcher)
const calcularPascua = (año) => {
  const a = año % 19;
  const b = Math.floor(año / 100);
  const c = año % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(año, mes - 1, dia);
};

const aClave = (fecha) => {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const esFeriado = (fecha) => {
  const clave = aClave(fecha);
  const mmdd = clave.slice(5);

  if (FERIADOS_FIJOS.includes(mmdd)) return true;
  if (FERIADOS_EXTRA.includes(clave)) return true;

  // Jueves y Viernes Santo (móviles)
  const pascua = calcularPascua(fecha.getFullYear());
  const juevesSanto = new Date(pascua);
  juevesSanto.setDate(pascua.getDate() - 3);
  const viernesSanto = new Date(pascua);
  viernesSanto.setDate(pascua.getDate() - 2);

  return clave === aClave(juevesSanto) || clave === aClave(viernesSanto);
};
const Icon = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    {children}
  </svg>
);

const IconBuscar = () => (
  <Icon>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </Icon>
);

const IconNuevo = () => (
  <Icon>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <line x1="19" y1="8" x2="19" y2="14" />
    <line x1="22" y1="11" x2="16" y2="11" />
  </Icon>
);

const IconCancelar = () => (
  <Icon>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);

const IconCheck = () => (
  <Icon>
    <polyline points="20 6 9 17 4 12" />
  </Icon>
);

const IconGuardar = () => (
  <Icon>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </Icon>
);

const IconRegistrar = () => (
  <Icon>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="12" y1="18" x2="12" y2="12" />
    <line x1="9" y1="15" x2="15" y2="15" />
  </Icon>
);

const IconImprimir = () => (
  <Icon>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </Icon>
);


export default function RecepcionModule() {
  // Estados principales
  const [tipoSolicitante, setTipoSolicitante] = useState('Natural');
  const [tipoDocumento, setTipoDocumento] = useState('Solicitud');
  
  // Estados para solicitante
  const [dniRuc, setDniRuc] = useState('');
  const [nombreSolicitante, setNombreSolicitante] = useState('');
  const [emailSolicitante, setEmailSolicitante] = useState('');
  const [telefonoSolicitante, setTelefonoSolicitante] = useState('');
  const [nombreIE, setNombreIE] = useState('');
  const [solicitanteEncontrado, setSolicitanteEncontrado] = useState(false);
  
  // Estados para documento
  const [asuntoId, setAsuntoId] = useState('');
  const [nombreDocumento, setNombreDocumento] = useState('');
  const [receptorDocumento, setReceptorDocumento] = useState('');
  const [fechaRecepcion, setFechaRecepcion] = useState('');
  
  // Estados de datos
  const [asuntos, setAsuntos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Estados de confirmación
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [expedienteCreado, setExpedienteCreado] = useState(null);
  const [mostrarCargo, setMostrarCargo] = useState(false);
  
  // Modal de nuevo solicitante
  const [mostrarModalNuevo, setMostrarModalNuevo] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoEmail, setNuevoEmail] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');

  // Configuración de API
  const API_URL = 'https://sistemaugel-actas-backend.onrender.com/api';

  // Inicializar fecha actual
  useEffect(() => {
  // ✅ CORRECCIÓN: Generar fecha local sin desfase UTC
  const hoy = new Date();
  const año = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  const fechaLocal = `${año}-${mes}-${dia}`; // Formato: YYYY-MM-DD en zona local
  setFechaRecepcion(fechaLocal);
}, []);

  // Cargar asuntos según tipo de documento
  useEffect(() => {
    cargarAsuntos();
  }, [tipoDocumento]);

  const cargarAsuntos = async () => {
    try {
      const documentoId = tipoDocumento === 'Solicitud' ? 1 : 2;
      const response = await fetch(`${API_URL}/asuntos?documento_id=${documentoId}`);
      const data = await response.json();
      
      // Filtrar solo asuntos activos
      const asuntosActivos = data.filter(asunto => asunto.activo === true);
      
      setAsuntos(asuntosActivos);
      if (asuntosActivos.length > 0) {
        setAsuntoId(asuntosActivos[0].id_asunto.toString());
      } else {
        setAsuntoId('');
      }
    } catch (err) {
      setError('Error al cargar asuntos');
    }
  };

  const buscarSolicitante = async () => {
    if (!dniRuc) {
      setError('Ingrese DNI o Código Modular/RUC');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const campo = tipoSolicitante === 'Natural' ? 'dni' : 'codigo_modular';
      const response = await fetch(`${API_URL}/solicitantes?${campo}=${dniRuc}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          const solicitante = data[0];
          setNombreSolicitante(solicitante.nombre_solicitante || '');
          setEmailSolicitante(solicitante.email || '');
          setTelefonoSolicitante(solicitante.telefono || '');
          if (tipoSolicitante === 'Jurídica') {
            setNombreIE(solicitante.nombre_solicitante || '');
          }
          setSolicitanteEncontrado(true);
          setSuccess('Solicitante encontrado');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError('Solicitante no encontrado. Use el botón "Nuevo" para registrarlo.');
          setTimeout(() => setError(''), 4000);
          limpiarDatosSolicitante();
        }
      } else {
        setError('Solicitante no encontrado. Use el botón "Nuevo" para registrarlo.');
        setTimeout(() => setError(''), 4000);
        limpiarDatosSolicitante();
      }
    } catch (err) {
      setError('Error al buscar solicitante');
      setTimeout(() => setError(''), 3000);
      limpiarDatosSolicitante();
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    if (!dniRuc) {
      setError('Ingrese DNI o Código Modular primero');
      setTimeout(() => setError(''), 3000);
      return;
    }
    setNuevoNombre('');
    setNuevoEmail('');
    setNuevoTelefono('');
    setMostrarModalNuevo(true);
  };

  const guardarNuevoSolicitante = async () => {
    if (!nuevoNombre.trim()) {
      setError('Ingrese el nombre del solicitante');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Primero verificar si ya existe un solicitante con ese DNI o código modular
      const campo = tipoSolicitante === 'Natural' ? 'dni' : 'codigo_modular';
      const checkResponse = await fetch(`${API_URL}/solicitantes?${campo}=${dniRuc}`);
      
      if (checkResponse.ok) {
        const existente = await checkResponse.json();
        if (existente && existente.length > 0) {
          // Ya existe un solicitante con ese DNI/código
          const solicitanteExistente = existente[0];
          setError(`Este ${tipoSolicitante === 'Natural' ? 'DNI' : 'código modular'} ya está registrado a nombre de: "${solicitanteExistente.nombre_solicitante}". Use el botón Buscar para cargarlo.`);
          setTimeout(() => setError(''), 6000);
          setLoading(false);
          return;
        }
      }

      // Si no existe, proceder con el registro
      const solicitanteData = {
        nombre_solicitante: nuevoNombre.trim(),
        nombre_tipo: tipoSolicitante === 'Natural' ? 'Natural' : 'Jurídica',
        ...(tipoSolicitante === 'Natural' ? { dni: dniRuc } : { codigo_modular: dniRuc }),
        email: nuevoEmail.trim(),
        telefono: nuevoTelefono.trim()
      };

      const response = await fetch(`${API_URL}/solicitantes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(solicitanteData)
      });

      if (response.ok) {
        const solicitante = await response.json();
        setNombreSolicitante(solicitante.nombre_solicitante);
        setEmailSolicitante(solicitante.email || '');
        setTelefonoSolicitante(solicitante.telefono || '');
        if (tipoSolicitante === 'Jurídica') {
          setNombreIE(solicitante.nombre_solicitante);
        }
        setSolicitanteEncontrado(true);
        setSuccess('Solicitante registrado exitosamente');
        setTimeout(() => setSuccess(''), 3000);
        setMostrarModalNuevo(false);
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.detail || 'Error al registrar solicitante');
        setTimeout(() => setError(''), 3000);
      }
    } catch (err) {
      setError('Error al guardar solicitante: ' + err.message);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const limpiarDatosSolicitante = () => {
    setNombreSolicitante('');
    setEmailSolicitante('');
    setTelefonoSolicitante('');
    setNombreIE('');
    setSolicitanteEncontrado(false);
  };

  const registrarExpediente = async () => {
    // Validaciones
    if (!dniRuc || !nombreSolicitante) {
      setError('Complete los datos del solicitante');
      setTimeout(() => setError(''), 3000);
      return;
    }
    
    if (!asuntoId || !receptorDocumento) {
      setError('Complete todos los campos requeridos');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Crear o obtener solicitante
      const solicitanteData = {
        nombre_solicitante: tipoSolicitante === 'Natural' ? nombreSolicitante : nombreIE,
        nombre_tipo: tipoSolicitante === 'Natural' ? 'Natural' : 'Jurídica',
        ...(tipoSolicitante === 'Natural' ? { dni: dniRuc } : { codigo_modular: dniRuc }),
        email: emailSolicitante,
        telefono: telefonoSolicitante
      };

      if (solicitanteEncontrado) {
  // YA EXISTE → solo usar sus datos
  const response = await fetch(
    `${API_URL}/solicitantes?${tipoSolicitante === 'Natural' ? 'dni' : 'codigo_modular'}=${dniRuc}`
  );
  const data = await response.json();
  solicitante = data[0];
} else {
  // NO EXISTE → crear
  const response = await fetch(`${API_URL}/solicitantes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(solicitanteData)
  });

  if (!response.ok) {
    throw new Error('No se pudo registrar el solicitante');
  }

  solicitante = await response.json();
}

      // 2. Crear expediente
const usuarioGuardado = sessionStorage.getItem('usuario');
let nombreUsuario = '';
try {
  const usuarioData = JSON.parse(usuarioGuardado || '{}');
  nombreUsuario = usuarioData.usuario || usuarioData.nombre || '';
} catch (e) {
  nombreUsuario = '';
}

if (!nombreUsuario) {
  throw new Error('No se pudo identificar el usuario. Inicie sesión nuevamente.');
}

const expedienteData = {
  solicitante_id: solicitante.id_solicitante,
  asunto_id: parseInt(asuntoId),
  fecha_recepcion: fechaRecepcion,
  receptor: receptorDocumento,
  nombre_documento: nombreDocumento || 'FUT',
  tipo_documento: tipoDocumento,
  usuario: nombreUsuario
};

const expedienteResponse = await fetch(`${API_URL}/expedientes`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Usuario': nombreUsuario
  },
  credentials: 'include',
  body: JSON.stringify(expedienteData)
});

if (!expedienteResponse.ok) {
  throw new Error('El servidor no pudo registrar el expediente');
}

const expediente = await expedienteResponse.json();

      // Calcular fecha límite (10 días hábiles)
      const fechaLimite = calcularFechaLimite(fechaRecepcion, 10);

      setExpedienteCreado({
        ...expediente,
        solicitante: solicitante,
        asunto_nombre: asuntos.find(a => a.id_asunto === parseInt(asuntoId))?.nombre_asunto,
        fecha_limite: fechaLimite,
        receptor: receptorDocumento
      });

      setMostrarConfirmacion(true);
      limpiarFormulario();
    } catch (err) {
      setError('Error al registrar expediente: ' + err.message);
      setTimeout(() => setError(''), 4000);
    } finally {
      setLoading(false);
    }
  };

  const calcularFechaLimite = (fechaInicioStr, diasHabiles) => {
  // Parsear como fecha LOCAL (evita el desfase UTC)
  const [y, m, d] = fechaInicioStr.split('-').map(Number);
  let fecha = new Date(y, m - 1, d);
  let diasAgregados = 0;

  while (diasAgregados < diasHabiles) {
    fecha.setDate(fecha.getDate() + 1);
    const diaSemana = fecha.getDay();
    const esFinDeSemana = diaSemana === 0 || diaSemana === 6;

    if (!esFinDeSemana && !esFeriado(fecha)) {
      diasAgregados++;
    }
  }

  return fecha.toLocaleDateString('es-PE');
};

  const limpiarFormulario = () => {
    setDniRuc('');
    setNombreSolicitante('');
    setEmailSolicitante('');
    setTelefonoSolicitante('');
    setNombreIE('');
    setNombreDocumento('');
    setReceptorDocumento('');
    setSolicitanteEncontrado(false);
    setError('');
    setSuccess('');
  };

  const imprimirCargo = () => {
    setMostrarCargo(true);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const cerrarConfirmacion = () => {
    setMostrarConfirmacion(false);
    setExpedienteCreado(null);
    setMostrarCargo(false);
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
      {/* Encabezado */}
      <div style={{
        background: 'linear-gradient(135deg, #083f8f 0%, #0ea5d7 100%)',
        padding: '32px',
        borderRadius: '12px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px rgba(8, 63, 143, 0.3)',
        color: 'white'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '32px',
              fontWeight: 'bold',
              margin: '0 0 8px 0',
              textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
            }}>
              NUEVO INGRESO DE EXPEDIENTE
            </h1>
            <p style={{ fontSize: '15px', opacity: 0.95, margin: 0 }}>
              Solicitudes y oficios dirigidos al área de Actas y Certificaciones
            </p>
          </div>
        </div>
      </div>

      {/* Formulario Principal Mejorado */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '36px', boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)', border: '1px solid #e2e8f0' }}>
        
        {/* Tipo de Solicitante */}
        <div style={{ marginBottom: '32px' }}>
          <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#083f8f', marginBottom: '14px', letterSpacing: '0.3px' }}>
            TIPO DE SOLICITANTE
          </label>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '12px 20px', borderRadius: '10px', border: tipoSolicitante === 'Natural' ? '2px solid #083f8f' : '2px solid #e2e8f0', backgroundColor: tipoSolicitante === 'Natural' ? '#f0f7ff' : '#ffffff', transition: 'all 0.2s', flex: '1', minWidth: '200px' }}>
              <input
                type="radio"
                value="Natural"
                checked={tipoSolicitante === 'Natural'}
                onChange={(e) => {
                  setTipoSolicitante(e.target.value);
                  limpiarDatosSolicitante();
                  setDniRuc('');
                }}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#083f8f' }}
              />
              <div>
                <span style={{ fontSize: '15px', color: '#1e293b', fontWeight: '600', display: 'block' }}>Persona Natural</span>
                <span style={{ fontSize: '12px', color: '#64748b' }}>DNI</span>
              </div>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '12px 20px', borderRadius: '10px', border: tipoSolicitante === 'Jurídica' ? '2px solid #083f8f' : '2px solid #e2e8f0', backgroundColor: tipoSolicitante === 'Jurídica' ? '#f0f7ff' : '#ffffff', transition: 'all 0.2s', flex: '1', minWidth: '200px' }}>
              <input
                type="radio"
                value="Jurídica"
                checked={tipoSolicitante === 'Jurídica'}
                onChange={(e) => {
                  setTipoSolicitante(e.target.value);
                  limpiarDatosSolicitante();
                  setDniRuc('');
                }}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#083f8f' }}
              />
              <div>
                <span style={{ fontSize: '15px', color: '#1e293b', fontWeight: '600', display: 'block' }}>Institución Educativa</span>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Código Modular</span>
              </div>
            </label>
          </div>
        </div>

        {/* Datos del Solicitante */}
        <div style={{ marginBottom: '32px', backgroundColor: '#f8fafc', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#083f8f', margin: '0', letterSpacing: '0.2px' }}>
              DATOS DEL SOLICITANTE
            </h3>
          </div>

          {tipoSolicitante === 'Natural' ? (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 0.6fr) 1fr', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                    DNI <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={dniRuc}
                      onChange={(e) => {
                        setDniRuc(e.target.value);
                        limpiarDatosSolicitante();
                      }}
                      maxLength={tipoSolicitante === 'Natural' ? 8 : 7}
                      placeholder="12345678"
                      style={{ flex: '1', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                      onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                    <button
                    onClick={buscarSolicitante}
                    disabled={loading}
                    style={{ padding: '11px 18px', backgroundColor: '#0ea5d7', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap', boxShadow: '0 2px 4px rgba(14, 165, 215, 0.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#0c93c1')}
                    onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#0ea5d7')}
                  >
                    {loading ? '⏳' : <><IconBuscar /> Buscar</>}
                  </button>

                  <button
                    onClick={abrirModalNuevo}
                    disabled={loading}
                    style={{ padding: '11px 18px', backgroundColor: '#254e8d', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#083f8f')}
                    onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#254e8d')}
                  >
                    <IconNuevo /> Nuevo
                  </button>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                    Nombre Completo <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                  type="text"
                  value={nombreSolicitante}
                  onChange={(e) => setNombreSolicitante(e.target.value)}
                  placeholder="Nombres y Apellidos"
                  style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', backgroundColor: '#ffffff', transition: 'all 0.2s', outline: 'none' }}
                  onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={emailSolicitante}
                    onChange={(e) => setEmailSolicitante(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                    onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={telefonoSolicitante}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 9) {
                        setTelefonoSolicitante(value);
                      }
                    }}
                    maxLength={9}
                    placeholder="999999999"
                    style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                    onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 0.6fr) 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                    Código Modular/RUC <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={dniRuc}
                      onChange={(e) => {
                        setDniRuc(e.target.value);
                        limpiarDatosSolicitante();
                    }}
                      maxLength={7}
                      placeholder="0123456"
                      style={{ flex: '1', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                      onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                    <button
                    onClick={buscarSolicitante}
                    disabled={loading}
                    style={{ padding: '11px 18px', backgroundColor: '#0ea5d7', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap', boxShadow: '0 2px 4px rgba(14, 165, 215, 0.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#0c93c1')}
                    onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#0ea5d7')}
                  >
                    {loading ? '⏳' : <><IconBuscar /> Buscar</>}
                  </button>

                  <button
                    onClick={abrirModalNuevo}
                    disabled={loading}
                    style={{ padding: '11px 18px', backgroundColor: '#254e8d', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#083f8f')}
                    onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#254e8d')}
                  >
                    <IconNuevo /> Nuevo
                  </button>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                    Nombre IE <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={nombreIE}
                    onChange={(e) => {
                      setNombreIE(e.target.value);
                      setNombreSolicitante(e.target.value);
                    }}
                    placeholder="Nombre de la Institución Educativa"
                    style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', backgroundColor: '#ffffff', transition: 'all 0.2s', outline: 'none' }}
                    onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Datos del Documento */}
        <div style={{ marginBottom: '32px', backgroundColor: '#f8fafc', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#083f8f', margin: '0', letterSpacing: '0.2px' }}>
              DATOS DEL DOCUMENTO
            </h3>
          </div>
          
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '12px 20px', borderRadius: '10px', border: tipoDocumento === 'Solicitud' ? '2px solid #083f8f' : '2px solid #e2e8f0', backgroundColor: tipoDocumento === 'Solicitud' ? '#f0f7ff' : '#ffffff', transition: 'all 0.2s', flex: '1', minWidth: '180px' }}>
              <input
                type="radio"
                value="Solicitud"
                checked={tipoDocumento === 'Solicitud'}
                onChange={(e) => setTipoDocumento(e.target.value)}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#083f8f' }}
              />
              <span style={{ fontSize: '15px', color: '#1e293b', fontWeight: '600' }}>Solicitud (FUT)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '12px 20px', borderRadius: '10px', border: tipoDocumento === 'Oficio' ? '2px solid #083f8f' : '2px solid #e2e8f0', backgroundColor: tipoDocumento === 'Oficio' ? '#f0f7ff' : '#ffffff', transition: 'all 0.2s', flex: '1', minWidth: '180px' }}>
              <input
                type="radio"
                value="Oficio"
                checked={tipoDocumento === 'Oficio'}
                onChange={(e) => setTipoDocumento(e.target.value)}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#083f8f' }}
              />
              <span style={{ fontSize: '15px', color: '#1e293b', fontWeight: '600' }}>Oficio</span>
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                Asunto <span style={{ color: '#dc2626' }}>*</span>
              </label>
              {asuntos.length > 0 ? (
                <select
                  value={asuntoId}
                  onChange={(e) => setAsuntoId(e.target.value)}
                  style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', backgroundColor: '#ffffff', cursor: 'pointer', transition: 'all 0.2s', outline: 'none' }}
                  onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                >
                  {asuntos.map(asunto => (
                    <option key={asunto.id_asunto} value={asunto.id_asunto}>
                      {asunto.nombre_asunto}
                    </option>
                  ))}
                </select>
              ) : (
                <div style={{ width: '100%', padding: '11px 14px', border: '2px solid #fbbf24', borderRadius: '8px', fontSize: '14px', fontWeight: '500', backgroundColor: '#fef3c7', color: '#92400e' }}>
                  No hay asuntos activos disponibles para {tipoDocumento}
                </div>
              )}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                Nombre del Documento
              </label>
              <input
                type="text"
                value={nombreDocumento}
                onChange={(e) => setNombreDocumento(e.target.value)}
                placeholder="Descripción adicional (opcional)"
                style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          </div>
        </div>

        {/* Datos de Recepción */}
        <div style={{ marginBottom: '32px', backgroundColor: '#f8fafc', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#083f8f', margin: '0', letterSpacing: '0.2px' }}>
              RECEPCIÓN
            </h3>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                Receptor del Documento <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="text"
                value={receptorDocumento}
                onChange={(e) => setReceptorDocumento(e.target.value)}
                placeholder="Nombre del colaborador que recibe"
                style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                Fecha de Recepción <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="date"
                value={fechaRecepcion}
                onChange={(e) => setFechaRecepcion(e.target.value)}
                style={{ width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                disabled 
              />
            </div>
          </div>
        </div>

        {/* Mensajes de Estado */}
        {error && (
          <div style={{ backgroundColor: '#fef2f2', border: '2px solid #dc2626', color: '#991b1b', padding: '14px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 2px 4px rgba(220, 38, 38, 0.1)' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ backgroundColor: '#f0fdf4', border: '2px solid #10b981', color: '#065f46', padding: '14px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.1)' }}>
            {success}
          </div>
        )}

        {/* Botones de Acción */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px', paddingTop: '24px', borderTop: '2px solid #e2e8f0' }}>
          <button
          onClick={limpiarFormulario}
          style={{ padding: '13px 28px', backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(100, 116, 139, 0.2)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#475569'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#64748b'}
        >
          <IconCancelar /> Cancelar
        </button>

        <button
          onClick={registrarExpediente}
          disabled={loading}
          style={{ padding: '13px 32px', background: loading ? '#9ca3af' : 'linear-gradient(135deg, #254e8d 0%, #083f8f 100%)', color: '#ffffff', border: 'none', borderRadius: '10px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.2s', boxShadow: loading ? 'none' : '0 4px 6px rgba(16, 185, 129, 0.3)', letterSpacing: '0.3px' }}
          onMouseOver={(e) => !loading && (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseOut={(e) => !loading && (e.currentTarget.style.transform = 'translateY(0)')}
        >
          {loading ? 'REGISTRANDO...' : <><IconRegistrar /> REGISTRAR EXPEDIENTE</>}
        </button>
        </div>
      </div>

      {/* Modal Nuevo Solicitante */}
      {mostrarModalNuevo && (
        <div style={{ position: 'fixed', top: '0', left: '0', right: '0', bottom: '0', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '1000', backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '32px', maxWidth: '520px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2), 0 10px 10px -5px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ backgroundColor: '#f0f7ff', borderRadius: '10px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              </div>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#083f8f', margin: '0', letterSpacing: '-0.3px' }}>
                  Registrar Nuevo Solicitante
                </h2>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                  Complete los datos para {tipoSolicitante === 'Natural' ? 'ciudadano' : 'institución'}
                </p>
              </div>
            </div>

            <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '10px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '13px', color: '#475569', fontWeight: '500' }}>
                {tipoSolicitante === 'Natural' ? 'DNI' : 'Código Modular'}: <span style={{ fontWeight: '700', color: '#083f8f' }}>{dniRuc}</span>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                {tipoSolicitante === 'Natural' ? 'Nombre Completo' : 'Nombre de la Institución'} <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="text"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                placeholder={tipoSolicitante === 'Natural' ? 'Nombres y Apellidos' : 'Nombre de la IE'}
                style={{ width: '100%', padding: '12px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                autoFocus
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                Email
              </label>
              <input
                type="email"
                value={nuevoEmail}
                onChange={(e) => setNuevoEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                style={{ width: '100%', padding: '12px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                Teléfono
              </label>
              <input
                type="tel"
                value={nuevoTelefono}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 9) {
                    setNuevoTelefono(value);
                  }
                }}
                maxLength={9}
                placeholder="999999999"
                style={{ width: '100%', padding: '12px 14px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#0ea5d7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
              onClick={() => setMostrarModalNuevo(false)}
              disabled={loading}
              style={{ padding: '12px 24px', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#cbd5e1')}
              onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#e2e8f0')}
            >
              <IconCancelar /> Cancelar
            </button>

            <button
              onClick={guardarNuevoSolicitante}
              disabled={loading}
              style={{ padding: '12px 28px', background: loading ? '#9ca3af' : 'linear-gradient(135deg, #254e8d 0%, #083f8f 100%)', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '700', transition: 'all 0.2s', boxShadow: loading ? 'none' : '0 4px 6px rgba(16, 185, 129, 0.3)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              {loading ? '⏳ Guardando...' : <><IconGuardar /> Guardar</>}
            </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmación */}
      {mostrarConfirmacion && expedienteCreado && (
        <div style={{ position: 'fixed', top: '0', left: '0', right: '0', bottom: '0', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '1000', backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '36px', maxWidth: '560px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2), 0 10px 10px -5px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' }}>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ backgroundColor: '#f0fdf4', borderRadius: '50%', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)' }}>
                <span style={{ fontSize: '48px' }}>✅</span>
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#083f8f', margin: '0 0 8px 0', letterSpacing: '-0.3px' }}>
                ¡Expediente Registrado!
              </h2>
              <p style={{ fontSize: '14px', color: '#64748b', margin: '0' }}>
                El expediente ha sido creado exitosamente
              </p>
            </div>

            <div style={{ backgroundColor: 'linear-gradient(135deg, #f8fafc 0%, #f0f7ff 100%)', padding: '24px', borderRadius: '12px', marginBottom: '28px', border: '2px solid #e2e8f0' }}>
              <div style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Nº Expediente</span>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#083f8f', marginTop: '6px' }}>
                  {expedienteCreado.num_expediente}
                </div>
              </div>
              <div style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Código de Seguimiento</span>
                <div style={{ fontSize: '17px', fontWeight: '700', color: '#0ea5d7', marginTop: '6px', letterSpacing: '1px', fontFamily: 'monospace' }}>
                  {expedienteCreado.firma_ruta}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fecha Límite de Atención</span>
                <div style={{ fontSize: '17px', fontWeight: '700', color: '#dc2626', marginTop: '6px' }}>
                  {expedienteCreado.fecha_limite}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
              onClick={imprimirCargo}
              style={{ padding: '14px 24px', backgroundColor: '#083f8f', color: '#ffffff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(8, 63, 143, 0.3)' }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#062f6b';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#083f8f';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <IconImprimir /> IMPRIMIR CARGO
            </button>

            <button
              onClick={cerrarConfirmacion}
              style={{ padding: '14px 32px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#ffffff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '700', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', gap: '10px' }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <IconCheck /> ACEPTAR
            </button>
            </div>
          </div>
        </div>
      )}

      {/* Cargo de Recepción para Imprimir */}
{expedienteCreado && (
  <div className="print-only">
    <style>{`
      .print-only { display: none; }

      @media print {
        @page { size: A4; margin: 0; }
        html, body { height: auto !important; margin: 0 !important; padding: 0 !important; }
        body * { visibility: hidden; }
        .print-only, .print-only * { visibility: visible; }
        .print-only { display: block; position: absolute; top: 0; left: 0; width: 100%; }
        .cargo, .cargo * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }

      .cargo {
        box-sizing: border-box;
        width: 100%;
        padding: 14mm 16mm;
        font-family: Arial, Helvetica, sans-serif;
        color: #111;
        font-size: 13px;
        line-height: 1.4;
      }

      /* Membrete */
      .cargo-header { display: flex; align-items: center; gap: 16px; border-bottom: 3px solid #083f8f; padding-bottom: 12px; margin-bottom: 20px; }
      .cargo-logo { width: 68px; height: 68px; object-fit: contain; flex-shrink: 0; }
      .cargo-header-texto { flex: 1; }
      .cargo-inst { font-size: 10px; letter-spacing: 1.5px; color: #555; text-transform: uppercase; }
      .cargo-ugel { font-size: 24px; font-weight: 800; color: #083f8f; margin: 2px 0; letter-spacing: 0.5px; }
      .cargo-area { font-size: 12px; color: #444; }
      .cargo-fecha { text-align: right; font-size: 10px; color: #555; text-transform: uppercase; letter-spacing: 0.5px; }
      .cargo-fecha strong { display: block; font-size: 12px; color: #111; text-transform: none; letter-spacing: 0; margin-top: 2px; }

      .cargo-titulo { text-align: center; font-size: 16px; font-weight: 800; letter-spacing: 2.5px; margin: 0 0 18px 0; text-transform: uppercase; color: #111; }

      /* Nº expediente */
      .cargo-nro { display: flex; justify-content: space-between; align-items: center; background: #f1f5f9; border: 1px solid #cbd5e1; border-left: 6px solid #083f8f; padding: 14px 18px; margin-bottom: 20px; }
      .cargo-nro small { display: block; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: #555; margin-bottom: 2px; }
      .cargo-nro strong { font-size: 24px; color: #083f8f; }
      .cargo-nro .der { text-align: right; }
      .cargo-nro .der strong { font-size: 16px; color: #111; }

      /* Secciones */
      .cargo-sec { font-size: 11px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; color: #083f8f; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 20px 0 8px 0; }
      .cargo-tabla { width: 100%; border-collapse: collapse; }
      .cargo-tabla td { padding: 8px 12px; border: 1px solid #e2e8f0; vertical-align: top; }
      .cargo-tabla td.k { width: 30%; background: #f8fafc; font-weight: 700; font-size: 12px; color: #333; }

      /* Código de seguimiento */
      .cargo-codigo { text-align: center; margin: 24px 0; padding: 18px 12px; border: 2px dashed #083f8f; background: #f8fafc; }
      .cargo-codigo small { display: block; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: #555; margin-bottom: 8px; }
      .cargo-codigo strong { font-family: 'Courier New', monospace; font-size: 26px; letter-spacing: 3px; color: #111; }

      /* Fecha límite */
      .cargo-limite { display: flex; justify-content: space-between; align-items: center; border: 2px solid #b91c1c; background: #fef2f2; padding: 12px 18px; margin-bottom: 20px; }
      .cargo-limite span { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #b91c1c; }
      .cargo-limite strong { font-size: 20px; color: #b91c1c; }

      /* Firmas */
      .cargo-firmas { display: flex; gap: 48px; margin-top: 70px; padding: 0 10px; }
      .cargo-firma { flex: 1; text-align: center; }
      .cargo-firma .linea { border-top: 1px solid #111; padding-top: 6px; font-size: 12px; font-weight: 600; }
      .cargo-firma small { color: #555; font-size: 11px; }

      /* Pie */
      .cargo-footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 11px; color: #444; line-height: 1.6; }
      .cargo-footer b { color: #083f8f; font-size: 12px; }
    `}</style>

    <div className="cargo">
      {/* Membrete con logo */}
      <div className="cargo-header">
        <img
          src="/logo-ugel.png"
          alt="Logo UGEL Santa"
          className="cargo-logo"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        <div className="cargo-header-texto">
          <div className="cargo-inst">Ministerio de Educación</div>
          <div className="cargo-ugel">UGEL SANTA</div>
          <div className="cargo-area">Área de Actas y Certificaciones</div>
        </div>
        <div className="cargo-fecha">
          Emitido el
          <strong>{new Date().toLocaleString('es-PE')}</strong>
        </div>
      </div>

      <h1 className="cargo-titulo">Cargo de Recepción de Expediente</h1>

      {/* Nº de expediente */}
      <div className="cargo-nro">
        <div>
          <small>N° de Expediente</small>
          <strong>{expedienteCreado.num_expediente}</strong>
        </div>
        <div className="der">
          <small>Fecha de recepción</small>
          <strong>{fechaRecepcion.split('-').reverse().join('/')}</strong>
        </div>
      </div>

      {/* Solicitante */}
      <div className="cargo-sec">Datos del solicitante</div>
      <table className="cargo-tabla">
        <tbody>
          <tr>
            <td className="k">
              {expedienteCreado.solicitante.nombre_tipo === 'Natural' ? 'DNI' : 'Código Modular'}
            </td>
            <td>{expedienteCreado.solicitante.dni || expedienteCreado.solicitante.codigo_modular}</td>
          </tr>
          <tr>
            <td className="k">
              {expedienteCreado.solicitante.nombre_tipo === 'Natural' ? 'Nombre completo' : 'Institución educativa'}
            </td>
            <td>{expedienteCreado.solicitante.nombre_solicitante}</td>
          </tr>
        </tbody>
      </table>

      {/* Documento */}
      <div className="cargo-sec">Datos del documento</div>
      <table className="cargo-tabla">
        <tbody>
          <tr>
            <td className="k">Asunto</td>
            <td>{expedienteCreado.asunto_nombre}</td>
          </tr>
          <tr>
            <td className="k">Recibido por</td>
            <td>{expedienteCreado.receptor}</td>
          </tr>
        </tbody>
      </table>

      {/* Código de seguimiento */}
      <div className="cargo-codigo">
        <small>Código de seguimiento</small>
        <strong>{expedienteCreado.firma_ruta}</strong>
      </div>

      {/* Fecha límite */}
      <div className="cargo-limite">
        <span>Fecha límite de atención</span>
        <strong>{expedienteCreado.fecha_limite}</strong>
      </div>

      {/* Firmas */}
      <div className="cargo-firmas">
        <div className="cargo-firma">
          <div className="linea">{expedienteCreado.receptor}</div>
          <small>Receptor – UGEL Santa</small>
        </div>
        <div className="cargo-firma">
          <div className="linea">{expedienteCreado.solicitante.nombre_solicitante}</div>
          <small>Solicitante</small>
        </div>
      </div>

      {/* Pie */}
      <div className="cargo-footer">
        Consulte el estado de su expediente en:<br />
        <b>https://sistema-ugel-actas-fronted.vercel.app/consulta-publica</b><br />
        ingresando su código de seguimiento.
      </div>
    </div>
  </div>
)}

    </div>
  );
}