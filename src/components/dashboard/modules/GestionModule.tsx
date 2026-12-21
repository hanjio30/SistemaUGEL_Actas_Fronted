/** @jsxImportSource preact */
import { useState, useEffect } from 'preact/hooks';

import { contarDiasHabiles, calcularFechaLimite } from '../../../utils/diasHabiles';
const Icon = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    {children}
  </svg>
);

const IconVer = () => (
  <Icon>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

const IconEditar = () => (
  <Icon>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </Icon>
);

const IconEliminar = () => (
  <Icon>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Icon>
);

const IconImprimir = () => (
  <Icon>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </Icon>
);

const IconGuardar = () => (
  <Icon>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </Icon>
);

const IconCancelar = () => (
  <Icon>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);

const CargoRecepcion = ({
  numExpediente, fechaRecepcion, solicitante, asunto,
  receptor, codigoSeguimiento, fechaLimite
}) => {
  const s = solicitante || {};
  const esNatural = s.nombre_tipo === 'Natural';

  return (
    <div className="print-only">
      <style>{`
        .print-only { display: none; }

        @media print {
          @page { size: A4; margin: 0; }
          html, body { height: auto !important; margin: 0 !important; padding: 0 !important; }
          body * { visibility: hidden; }
          .no-print { display: none !important; }
          .print-only, .print-only * { visibility: visible; }
          .print-only { display: block; position: absolute; top: 0; left: 0; width: 100%; }
          .cargo, .cargo * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .gestion-root { min-height: 0 !important; padding: 0 !important; }
        }

        .cargo { box-sizing: border-box; width: 100%; padding: 14mm 16mm; font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 13px; line-height: 1.4; }
        .cargo-header { display: flex; align-items: center; gap: 16px; border-bottom: 3px solid #083f8f; padding-bottom: 12px; margin-bottom: 20px; }
        .cargo-logo { width: 68px; height: 68px; object-fit: contain; flex-shrink: 0; }
        .cargo-header-texto { flex: 1; }
        .cargo-inst { font-size: 10px; letter-spacing: 1.5px; color: #555; text-transform: uppercase; }
        .cargo-ugel { font-size: 24px; font-weight: 800; color: #083f8f; margin: 2px 0; letter-spacing: 0.5px; }
        .cargo-area { font-size: 12px; color: #444; }
        .cargo-fecha { text-align: right; font-size: 10px; color: #555; text-transform: uppercase; letter-spacing: 0.5px; }
        .cargo-fecha strong { display: block; font-size: 12px; color: #111; text-transform: none; letter-spacing: 0; margin-top: 2px; }
        .cargo-titulo { text-align: center; font-size: 16px; font-weight: 800; letter-spacing: 2.5px; margin: 0 0 18px 0; text-transform: uppercase; color: #111; }
        .cargo-nro { display: flex; justify-content: space-between; align-items: center; background: #f1f5f9; border: 1px solid #cbd5e1; border-left: 6px solid #083f8f; padding: 14px 18px; margin-bottom: 20px; }
        .cargo-nro small { display: block; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: #555; margin-bottom: 2px; }
        .cargo-nro strong { font-size: 24px; color: #083f8f; }
        .cargo-nro .der { text-align: right; }
        .cargo-nro .der strong { font-size: 16px; color: #111; }
        .cargo-sec { font-size: 11px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; color: #083f8f; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 20px 0 8px 0; }
        .cargo-tabla { width: 100%; border-collapse: collapse; }
        .cargo-tabla td { padding: 8px 12px; border: 1px solid #e2e8f0; vertical-align: top; }
        .cargo-tabla td.k { width: 30%; background: #f8fafc; font-weight: 700; font-size: 12px; color: #333; }
        .cargo-codigo { text-align: center; margin: 24px 0; padding: 18px 12px; border: 2px dashed #083f8f; background: #f8fafc; }
        .cargo-codigo small { display: block; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: #555; margin-bottom: 8px; }
        .cargo-codigo strong { font-family: 'Courier New', monospace; font-size: 26px; letter-spacing: 3px; color: #111; }
        .cargo-limite { display: flex; justify-content: space-between; align-items: center; border: 2px solid #b91c1c; background: #fef2f2; padding: 12px 18px; margin-bottom: 20px; }
        .cargo-limite span { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #b91c1c; }
        .cargo-limite strong { font-size: 20px; color: #b91c1c; }
        .cargo-firmas { display: flex; gap: 48px; margin-top: 70px; padding: 0 10px; }
        .cargo-firma { flex: 1; text-align: center; }
        .cargo-firma .linea { border-top: 1px solid #111; padding-top: 6px; font-size: 12px; font-weight: 600; min-height: 16px; }
        .cargo-firma small { color: #555; font-size: 11px; }
        .cargo-footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 11px; color: #444; line-height: 1.6; }
        .cargo-footer b { color: #083f8f; font-size: 12px; }
      `}</style>

      <div className="cargo">
        <div className="cargo-header">
          <img
            src="/logo.png"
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

        <div className="cargo-nro">
          <div>
            <small>N° de Expediente</small>
            <strong>{numExpediente}</strong>
          </div>
          <div className="der">
            <small>Fecha de recepción</small>
            <strong>{fechaRecepcion}</strong>
          </div>
        </div>

        <div className="cargo-sec">Datos del solicitante</div>
        <table className="cargo-tabla">
          <tbody>
            <tr>
              <td className="k">{esNatural ? 'DNI' : 'Código Modular'}</td>
              <td>{s.dni || s.codigo_modular || '-'}</td>
            </tr>
            <tr>
              <td className="k">{esNatural ? 'Nombre completo' : 'Institución educativa'}</td>
              <td>{s.nombre_solicitante || '-'}</td>
            </tr>
          </tbody>
        </table>

        <div className="cargo-sec">Datos del documento</div>
        <table className="cargo-tabla">
          <tbody>
            <tr>
              <td className="k">Asunto</td>
              <td>{asunto || '-'}</td>
            </tr>
            <tr>
              <td className="k">Recibido por</td>
              <td>{receptor || '-'}</td>
            </tr>
          </tbody>
        </table>

        <div className="cargo-codigo">
          <small>Código de seguimiento</small>
          <strong>{codigoSeguimiento}</strong>
        </div>

        <div className="cargo-limite">
          <span>Fecha límite de atención</span>
          <strong>{fechaLimite}</strong>
        </div>

        <div className="cargo-firmas">
          <div className="cargo-firma">
            <div className="linea">{receptor || ''}</div>
            <small>Receptor – UGEL Santa</small>
          </div>
          <div className="cargo-firma">
            <div className="linea">{s.nombre_solicitante || ''}</div>
            <small>Solicitante</small>
          </div>
        </div>

        <div className="cargo-footer">
          Consulte el estado de su expediente en:<br />
          <b>https://sistema-ugel-actas-fronted.vercel.app/consulta-publica</b><br />
          ingresando su código de seguimiento.
        </div>
      </div>
    </div>
  );
};


export default function GestionModule() {
  const [expedientes, setExpedientes] = useState([]);
  const [expedienteSeleccionado, setExpedienteSeleccionado] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroFecha, setFiltroFecha] = useState('Este mes');
  const [paginaActual, setPaginaActual] = useState(1);
  const [porPagina, setPorPagina] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [formData, setFormData] = useState({});
  const [documentos, setDocumentos] = useState([]);
  const [asuntos, setAsuntos] = useState([]);
  const [fechaEspecifica, setFechaEspecifica] = useState('');
  const [estadoSolicitante, setEstadoSolicitante] = useState('idle'); 

  const API_BASE = 'https://sistemaugel-actas-backend.onrender.com/api';
  const colores = {
    primario: '#083f8f',
    secundario: '#0ea5d7',
    texto: '#6b7280',
    fondo: '#f3f4f6',
    blanco: '#ffffff',
    exito: '#10b981',
    error: '#dc2626',
    advertencia: '#f59e0b'
  };
  const armarFormData = (exp) => ({
  observaciones: exp.observaciones || '',
  documento_id: exp.asunto?.documento?.id_documento ?? exp.asunto?.documento_id ?? '',
  asunto_id: exp.asunto_id ?? exp.asunto?.id_asunto ?? '',
  nombre_solicitante: exp.solicitante?.nombre_solicitante || '',
  dni: exp.solicitante?.dni || '',
  codigo_modular: exp.solicitante?.codigo_modular || '',
  email: exp.solicitante?.email || '',
  telefono: exp.solicitante?.telefono || '',
  nombre_tipo: exp.solicitante?.nombre_tipo || '',
});

const cargarCatalogos = async () => {
  try {
    let docs = documentos;
    let asus = asuntos;

    if (!docs.length || !asus.length) {
      const [rDoc, rAsu] = await Promise.all([
        fetch(`${API_BASE}/documentos`),
        fetch(`${API_BASE}/asuntos`)
      ]);
      if (!rDoc.ok || !rAsu.ok) throw new Error('No se pudieron cargar los catálogos');
      docs = await rDoc.json();
      asus = await rAsu.json();
      setDocumentos(docs);
      setAsuntos(asus);
    }

    // Si el expediente no trajo el tipo, lo deducimos desde el asunto
    setFormData((prev) => {
      if (prev.documento_id) return prev;
      const a = asus.find((x) => String(x.id_asunto ?? x.id) === String(prev.asunto_id));
      return a ? { ...prev, documento_id: a.documento_id ?? a.id_documento ?? a.tipo_documento_id ?? '' } : prev;
    });
  } catch (err) {
    alert(err.message);
  }
};

const asuntosDelDocumento = asuntos.filter(
  (a) => String(a.documento_id ?? a.id_documento ?? a.tipo_documento_id) === String(formData.documento_id)
);

const inputStyle = {
  width: '100%',
  padding: '8px 12px',
  border: `2px solid ${colores.fondo}`,
  borderRadius: '8px',
  fontSize: '14px',
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box',
  backgroundColor: colores.blanco
};

const setCampo = (campo, valor) => setFormData((prev) => ({ ...prev, [campo]: valor }));
// Ajusta estos valores a los que realmente guardas en la BD
const TIPOS_SOLICITANTE = ['Natural', 'Jurídica'];
const esNatural = (formData.nombre_tipo || '').toLowerCase() === 'natural';
const identificador = esNatural ? formData.dni : formData.codigo_modular;

useEffect(() => {
  if (!modoEdicion || !formData.nombre_tipo) return;

  const largoMin = esNatural ? 8 : 6; // ajusta al largo real de tu código modular
  if (!identificador || identificador.length < largoMin) {
    setEstadoSolicitante('idle');
    return;
  }

  const timer = setTimeout(async () => {
    setEstadoSolicitante('buscando');
    try {
      const params = new URLSearchParams({ nombre_tipo: formData.nombre_tipo, valor: identificador });
      const r = await fetch(`${API_BASE}/solicitantes/buscar?${params}`);

      if (r.ok) {
        const s = await r.json();
        setFormData((prev) => ({
          ...prev,
          nombre_solicitante: s.nombre_solicitante || '',
          email: s.email || '',
          telefono: s.telefono || ''
        }));
        setEstadoSolicitante('encontrado');
      } else if (r.status === 404) {
        // Si venía de uno encontrado, limpiamos los campos autorrellenados
        if (estadoSolicitante === 'encontrado') {
          setFormData((prev) => ({ ...prev, nombre_solicitante: '', email: '', telefono: '' }));
        }
        setEstadoSolicitante('nuevo');
      } else {
        setEstadoSolicitante('idle');
      }
    } catch {
      setEstadoSolicitante('idle');
    }
  }, 500); // espera 0.5 s después de dejar de escribir

  return () => clearTimeout(timer);
}, [identificador, formData.nombre_tipo, modoEdicion]);

const inputDeshabilitado = { backgroundColor: colores.fondo, cursor: 'not-allowed', color: '#9ca3af' };

// OJO: es una función, no un componente. Si fuera un componente, el input perdería el foco en cada tecla.
const fila = (label, contenido) => (
  <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '12px', alignItems: 'center' }}>
    <span style={{ fontWeight: '600', color: colores.texto }}>{label}</span>
    {contenido}
  </div>
);

const docId = (d) =>
  d.id_documento ?? d.id ?? d.documento_id ?? d.id_tipo ?? Object.values(d)[0];

const docNombre = (d) =>
  d.nombre_documento ?? d.nombre ?? d.tipo ?? d.nombre_tipo ?? d.descripcion ??
  Object.values(d).find((v) => typeof v === 'string') ?? '';
const tipoDocumentoNombre =
  expedienteSeleccionado?.asunto?.documento?.nombre_documento ||
  docNombre(documentos.find((d) => String(docId(d)) === String(formData.documento_id)) || {}) ||
  '-';

  const estadoConfig = {
  'RECEPCIONADO': { emoji: '⚪', color: '#9ca3af', bgColor: '#f3f4f6' },
  'EN PROCESO': { emoji: '🟡', color: '#f59e0b', bgColor: '#fef3c7' },
  'LISTO PARA ENTREGA': { emoji: '🟢', color: '#10b981', bgColor: '#d1fae5' }
};

  useEffect(() => {
    cargarExpedientes();
  }, []);

  useEffect(() => {
  setPaginaActual(1);
  }, [busqueda, filtroEstado, filtroFecha,fechaEspecifica, porPagina]);

  const cargarExpedientes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/expedientes`);
      if (!response.ok) throw new Error('Error al cargar expedientes');
      const data = await response.json();
      setExpedientes(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calcularDiasTranscurridos = (fechaRecepcion) => {
  return contarDiasHabiles(fechaRecepcion);
  };

  const filtrarPorFecha = (fechaRecepcion) => {
    if (!fechaRecepcion) return false;
    
    // Extraer solo la parte de la fecha
    const fechaStr = fechaRecepcion.split('T')[0];
    const [year, month, day] = fechaStr.split('-').map(Number);
    const fechaExp = new Date(year, month - 1, day);
    
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (filtroFecha === 'Todos') return true;
    
    if (filtroFecha === 'Esta semana') {
      const inicioSemana = new Date(hoy);
      inicioSemana.setDate(hoy.getDate() - hoy.getDay());
      inicioSemana.setHours(0, 0, 0, 0);
      return fechaExp >= inicioSemana;
    }
    
    if (filtroFecha === 'Este mes') {
      return fechaExp.getMonth() === hoy.getMonth() && 
             fechaExp.getFullYear() === hoy.getFullYear();
    }
    if (filtroFecha === 'Día específico') {
      if (!fechaEspecifica) return true;
      return fechaStr === fechaEspecifica;
    }
    return true;
  };

  const expedientesFiltrados = expedientes.filter(exp => {
  // Solo mostrar expedientes con estados válidos
  const estadosValidos = ['RECEPCIONADO', 'EN PROCESO', 'LISTO PARA ENTREGA'];
  if (!estadosValidos.includes(exp.estado)) {
    return false;
  }

  const coincideBusqueda = 
    exp.num_expediente?.toLowerCase().includes(busqueda.toLowerCase()) ||
    exp.solicitante?.nombre_solicitante?.toLowerCase().includes(busqueda.toLowerCase()) ||
    exp.asunto?.nombre_asunto?.toLowerCase().includes(busqueda.toLowerCase()) ||
    exp.firma_ruta?.toLowerCase().includes(busqueda.toLowerCase());

  const coincideEstado = filtroEstado === 'Todos' || exp.estado === filtroEstado;
  
  const coincideFecha = filtrarPorFecha(exp.fecha_recepcion);

  return coincideBusqueda && coincideEstado && coincideFecha;
});

const totalPaginas = Math.max(1, Math.ceil(expedientesFiltrados.length / porPagina));
const paginaSegura = Math.min(paginaActual, totalPaginas); // por si se borra el último de una página
const inicio = (paginaSegura - 1) * porPagina;
const expedientesPaginados = expedientesFiltrados.slice(inicio, inicio + porPagina);

const obtenerPaginas = () => {
  if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  const paginas = [1];
  if (paginaSegura > 3) paginas.push('...');
  for (let i = Math.max(2, paginaSegura - 1); i <= Math.min(totalPaginas - 1, paginaSegura + 1); i++) {
    paginas.push(i);
  }
  if (paginaSegura < totalPaginas - 2) paginas.push('...');
  paginas.push(totalPaginas);
  return paginas;
};

const estiloBotonPag = (activo = false, deshabilitado = false) => ({
  minWidth: '36px',
  padding: '8px 12px',
  border: `2px solid ${activo ? colores.primario : colores.fondo}`,
  borderRadius: '6px',
  backgroundColor: activo ? colores.primario : colores.blanco,
  color: activo ? colores.blanco : colores.texto,
  fontSize: '14px',
  fontWeight: '500',
  cursor: deshabilitado ? 'not-allowed' : 'pointer',
  opacity: deshabilitado ? 0.5 : 1
});

  const verDetalleExpediente = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/expedientes/${id}`);
      if (!response.ok) throw new Error('Error al cargar detalle');
      const data = await response.json();
      setExpedienteSeleccionado(data);
      setFormData(armarFormData(data));
      setModoEdicion(false);
      cargarCatalogos();
    } catch (err) {
      setError(err.message);
    }
  };

  const cerrarDetalle = () => {
    setExpedienteSeleccionado(null);
    setModoEdicion(false);
    setFormData({});
  };

  const editarExpediente = async () => {
  if (!modoEdicion) {
    setModoEdicion(true);
    cargarCatalogos();
    setEstadoSolicitante('idle');
    return;
  }

  // Validaciones básicas
  if (!formData.asunto_id) {
    alert('Seleccione el tipo de documento y el asunto');
    return;
  }

if (!formData.nombre_tipo) {
  alert('Seleccione el tipo de solicitante');
  return;
}
if (!identificador) {
  alert(esNatural ? 'Ingrese el DNI' : 'Ingrese el código modular');
  return;
}
if (estadoSolicitante === 'buscando') {
  alert('Espere a que termine la búsqueda del solicitante');
  return;
}
if (estadoSolicitante === 'nuevo' && !formData.nombre_solicitante.trim()) {
  alert('Ingrese el nombre del nuevo solicitante');
  return;
}

  try {
    const response = await fetch(`${API_BASE}/expedientes/${expedienteSeleccionado.id_expediente}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        observaciones: formData.observaciones,
        asunto_id: Number(formData.asunto_id),
        solicitante: {
        nombre_tipo: formData.nombre_tipo,
        nombre_solicitante: formData.nombre_solicitante.trim(),
        dni: esNatural ? (formData.dni || null) : null,
        codigo_modular: esNatural ? null : (formData.codigo_modular || null),
        email: formData.email || null,
        telefono: formData.telefono || null
        }
      })
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const detalle = body.messages ? Object.values(body.messages).flat().join('\n') : body.error;
      throw new Error(detalle || 'Error al actualizar expediente');
    }

    const resultado = await response.json();
    alert('Expediente actualizado exitosamente');
    setExpedienteSeleccionado(resultado.data);   // <-- .data (antes se guardaba todo el objeto)
    setFormData(armarFormData(resultado.data));
    setModoEdicion(false);
    cargarExpedientes();
  } catch (err) {
    alert('Error al actualizar: ' + err.message);
  }
};

  const cancelarEdicion = () => {
  setModoEdicion(false);
  setFormData(armarFormData(expedienteSeleccionado));
  setEstadoSolicitante('idle');
};

  const borrarExpediente = async () => {
    if (!confirm('¿Está seguro de que desea eliminar este expediente? Esta acción no se puede deshacer.')) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE}/expedientes/${expedienteSeleccionado.id_expediente}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Error al eliminar expediente');
      
      alert('Expediente eliminado exitosamente');
      cerrarDetalle();
      cargarExpedientes();
    } catch (err) {
      alert('Error al eliminar: ' + err.message);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    // Extraer los componentes de la fecha directamente del string
    // Esto evita problemas de zona horaria
    const fechaStr = fecha.split('T')[0]; // Obtener solo YYYY-MM-DD
    const [year, month, day] = fechaStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const truncarTexto = (texto, maxLength = 20) => {
    if (!texto) return '-';
    return texto.length > maxLength ? texto.substring(0, maxLength) + '...' : texto;
  };

  const imprimirExpediente = () => {
    window.print();
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px',
        color: colores.texto 
      }}>
        <div>Cargando expedientes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        padding: '20px', 
        backgroundColor: colores.error, 
        color: colores.blanco,
        borderRadius: '8px',
        margin: '20px'
      }}>
        Error: {error}
      </div>
    );
  }

  return (
    <div className="gestion-root" style={{ 
      padding: '24px', 
      backgroundColor: colores.fondo,
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {!expedienteSeleccionado ? (
  // VISTA PRINCIPAL - LISTA DE EXPEDIENTES
  <>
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
            EXPEDIENTES TOTALES
          </h1>
          <p style={{ fontSize: '15px', opacity: 0.95, margin: 0 }}>
            Seguimiento y gestión de los expedientes recepcionados en área de Actas y Certificaciones
          </p>
        </div>
      </div>
    </div>
          {/* Barra de búsqueda y filtros */}
          <div style={{ padding: '24px', borderBottom: `1px solid ${colores.fondo}` }}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1', minWidth: '200px' }}>
                <input
                  type="text"
                  placeholder="Buscar por N° expediente, solicitante, asunto..."
                  value={busqueda}
                  onInput={(e) => setBusqueda(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: `2px solid ${colores.fondo}`,
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = colores.secundario}
                  onBlur={(e) => e.target.style.borderColor = colores.fondo}
                />
              </div>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                style={{
                  padding: '12px 16px',
                  border: `2px solid ${colores.fondo}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: colores.blanco,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="Todos">Todos</option>
                <option value="RECEPCIONADO">Recepcionado</option>
                <option value="EN PROCESO">En Proceso</option>
                <option value="LISTO PARA ENTREGAR">Listo para Entrega</option>
              </select>
              <select
                value={filtroFecha}
                onChange={(e) => setFiltroFecha(e.target.value)}
                style={{
                  padding: '12px 16px',
                  border: `2px solid ${colores.fondo}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: colores.blanco,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="Todos">Todas las fechas</option>
                <option value="Esta semana">Esta semana</option>
                <option value="Este mes">Este mes</option>
                <option value="Día específico">Día específico</option>
              </select>

              {filtroFecha === 'Día específico' && (
                <input
                  type="date"
                  value={fechaEspecifica}
                  onChange={(e) => setFechaEspecifica(e.target.value)}
                  style={{
                    padding: '12px 16px',
                    border: `2px solid ${colores.fondo}`,
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: colores.blanco,
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                />
              )}
            </div>

            {/* Leyenda */}
            <div style={{ 
              display: 'flex', 
              gap: '16px', 
              fontSize: '13px',
              color: colores.texto,
              flexWrap: 'wrap'
            }}>
              <span>⚪ RECEPCIONADO</span>
              <span>🟡 EN PROCESO</span>
              <span>🟢 LISTO PARA ENTREGAR</span>
            </div>
          </div>

          {/* Tabla de expedientes */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: colores.fondo }}>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: colores.texto }}>ESTADO</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: colores.texto }}>N° EXP</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: colores.texto }}>SOLICITANTE</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: colores.texto }}>ASUNTO</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: colores.texto }}>DÍAS</th>
                  <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: colores.texto }}>ACCIÓN</th>
                </tr>
              </thead>
              <tbody>
                {expedientesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ 
                      padding: '40px', 
                      textAlign: 'center', 
                      color: colores.texto 
                    }}>
                      No se encontraron expedientes
                    </td>
                  </tr>
                ) : (
                  expedientesPaginados.map((exp) => {
                    const dias = calcularDiasTranscurridos(exp.fecha_recepcion);
                    const limiteAlcanzado = dias >= 10;
                    const config = estadoConfig[exp.estado] || estadoConfig['RECEPCIONADO'];
                    
                    return (
                      <tr 
                        key={exp.id_expediente}
                        style={{ 
                          borderBottom: `1px solid ${colores.fondo}`,
                          transition: 'background-color 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = colores.fondo}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <td style={{ padding: '16px' }}>
  <div style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    borderRadius: '6px',
    backgroundColor: config.bgColor
  }}>
    <span style={{ fontSize: '18px' }}>{config.emoji}</span>
    <span style={{ 
      fontSize: '12px',
      color: config.color,
      fontWeight: '600'
    }}>
      {exp.estado}
    </span>
  </div>
</td>
                        <td style={{ padding: '16px', fontSize: '14px', fontWeight: '500' }}>
                          {exp.num_expediente}
                        </td>
                        <td style={{ padding: '16px', fontSize: '14px', color: colores.texto }}>
                          {truncarTexto(exp.solicitante?.nombre_solicitante, 25)}
                        </td>
                        <td style={{ padding: '16px', fontSize: '14px', color: colores.texto }}>
                          {truncarTexto(exp.asunto?.nombre_asunto, 20)}
                        </td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ 
                            fontSize: '14px',
                            color: limiteAlcanzado ? colores.error : colores.texto,
                            fontWeight: limiteAlcanzado ? '600' : '400'
                          }}>
                            {dias}/10 {limiteAlcanzado && ''}
                          </span>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <button
                          onClick={() => verDetalleExpediente(exp.id_expediente)}
                          title="Visualizar expediente"
                          aria-label="Visualizar expediente"
                          style={{
                            padding: '8px 12px',
                            backgroundColor: colores.secundario,
                            color: colores.blanco,
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = colores.primario}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = colores.secundario}
                        >
                          <IconVer />
                        </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer con contador y paginación */}
          <div style={{
            padding: '16px 24px',
            borderTop: `1px solid ${colores.fondo}`,
            fontSize: '14px',
            color: colores.texto,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span>
                Mostrando {expedientesFiltrados.length === 0 ? 0 : inicio + 1}–{Math.min(inicio + porPagina, expedientesFiltrados.length)} de {expedientesFiltrados.length} expedientes
                {expedientesFiltrados.length !== expedientes.length && ` (${expedientes.length} en total)`}
              </span>
              <select
                value={porPagina}
                onChange={(e) => setPorPagina(Number(e.target.value))}
                style={{
                  padding: '6px 10px',
                  border: `2px solid ${colores.fondo}`,
                  borderRadius: '6px',
                  fontSize: '13px',
                  backgroundColor: colores.blanco,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value={10}>10 por página</option>
                <option value={20}>20 por página</option>
                <option value={50}>50 por página</option>
              </select>
            </div>

            {totalPaginas > 1 && (
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setPaginaActual(paginaSegura - 1)}
                  disabled={paginaSegura === 1}
                  style={estiloBotonPag(false, paginaSegura === 1)}
                >
                  ← Anterior
                </button>

                {obtenerPaginas().map((p, i) =>
                  p === '...' ? (
                    <span key={`puntos-${i}`} style={{ padding: '0 4px' }}>…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPaginaActual(p)}
                      style={estiloBotonPag(p === paginaSegura)}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  onClick={() => setPaginaActual(paginaSegura + 1)}
                  disabled={paginaSegura === totalPaginas}
                  style={estiloBotonPag(false, paginaSegura === totalPaginas)}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </div>
      </>
      ) : (
        // VISTA DETALLE DEL EXPEDIENTE
        <>

          <div className="no-print" style={{ 
            backgroundColor: colores.blanco, 
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            overflow: 'hidden',
            maxWidth: '900px',
            margin: '0 auto'
            }}>
            {/* Header del detalle - NO SE IMPRIME */}
            <div 
              className="no-print"
              style={{ 
                padding: '24px',
                borderBottom: `1px solid ${colores.fondo}`,
                backgroundColor: colores.primario,
                color: colores.blanco,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <h2 style={{ 
                margin: '0',
                fontSize: '22px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                EXPEDIENTE N° {expedienteSeleccionado.num_expediente}
              </h2>
              <button
                onClick={cerrarDetalle}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'transparent',
                  color: colores.blanco,
                  border: `2px solid ${colores.blanco}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                ✕ Cerrar
              </button>
            </div>

            {/* CONTENIDO IMPRIMIBLE */}
            <div id="area-impresion" style={{ padding: '32px' }}>
              {/* Encabezado para impresión */}
              <div style={{ 
                marginBottom: '32px', 
                textAlign: 'center',
                borderBottom: '3px solid #083f8f',
                paddingBottom: '16px'
              }}>
                <h1 style={{ 
                  margin: '0 0 8px 0', 
                  fontSize: '24px',
                  color: colores.primario,
                  fontWeight: '700'
                }}>
                  EXPEDIENTE N° {expedienteSeleccionado.num_expediente}
                </h1>
                <p style={{ 
                  margin: '0', 
                  fontSize: '13px',
                  color: colores.texto,
                  fontFamily: 'monospace'
                }}>
                  Código de Seguimiento: {expedienteSeleccionado.firma_ruta}
                </p>
              </div>

              {/* Información General */}
              <div className="seccion-impresion" style={{ marginBottom: '28px' }}>
                <h3 style={{ 
                  margin: '0 0 16px 0',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: colores.primario,
                  borderBottom: `2px solid ${colores.fondo}`,
                  paddingBottom: '8px'
                }}>
                  INFORMACIÓN GENERAL
                </h3>
                <div style={{ display: 'grid', gap: '10px', fontSize: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '12px' }}>
                    <span style={{ fontWeight: '600', color: colores.texto }}>Estado:</span>
                    <span style={{ 
                      color: estadoConfig[expedienteSeleccionado.estado]?.color || colores.texto,
                      fontWeight: '600'
                    }}>
                      {estadoConfig[expedienteSeleccionado.estado]?.emoji} {expedienteSeleccionado.estado}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '12px' }}>
                    <span style={{ fontWeight: '600', color: colores.texto }}>Fecha Recepción:</span>
                    <span>{formatearFecha(expedienteSeleccionado.fecha_recepcion)}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '12px' }}>
                    <span style={{ fontWeight: '600', color: colores.texto }}>Días transcurridos:</span>
                    <span style={{ 
                      color: calcularDiasTranscurridos(expedienteSeleccionado.fecha_recepcion) >= 10 ? colores.error : colores.texto,
                      fontWeight: '600'
                    }}>
                      {calcularDiasTranscurridos(expedienteSeleccionado.fecha_recepcion)} de 10 días
                      {calcularDiasTranscurridos(expedienteSeleccionado.fecha_recepcion) >= 10 && ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* Solicitante */}
              <div className="seccion-impresion" style={{ marginBottom: '28px' }}>
                <h3 style={{
                  margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600',
                  color: colores.primario, borderBottom: `2px solid ${colores.fondo}`, paddingBottom: '8px'
                }}>
                  SOLICITANTE
                </h3>
                <div style={{ display: 'grid', gap: '10px', fontSize: '14px' }}>
                  {modoEdicion
                    ? fila('Tipo:',
                        <select
                          value={formData.nombre_tipo}
                          onChange={(e) => setFormData({
                            ...formData,
                            nombre_tipo: e.target.value,
                            dni: '', codigo_modular: '',
                            nombre_solicitante: '', email: '', telefono: ''
                          })}
                          style={inputStyle}
                        >
                          <option value="">Seleccione tipo</option>
                          {TIPOS_SOLICITANTE.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      )
                    : fila('Tipo:', <span>{expedienteSeleccionado.solicitante?.nombre_tipo || '-'}</span>)}

                  {modoEdicion ? (
                    <>
                      {fila('DNI:', <input type="text" value={formData.dni} maxLength={20}
                        disabled={!esNatural}
                        onInput={(e) => setCampo('dni', e.target.value)}
                        style={{ ...inputStyle, ...(!esNatural ? inputDeshabilitado : {}) }} />)}
                      {fila('Código Modular:', <input type="text" value={formData.codigo_modular} maxLength={20}
                        disabled={esNatural}
                        onInput={(e) => setCampo('codigo_modular', e.target.value)}
                        style={{ ...inputStyle, ...(esNatural ? inputDeshabilitado : {}) }} />)}

                      {estadoSolicitante !== 'idle' && fila('',
                        <span style={{
                          fontSize: '12px', fontWeight: '600',
                          color: estadoSolicitante === 'encontrado' ? colores.exito
                              : estadoSolicitante === 'nuevo' ? colores.advertencia : colores.texto
                        }}>
                          {estadoSolicitante === 'buscando' && 'Buscando...'}
                          {estadoSolicitante === 'encontrado' && 'Solicitante registrado: datos cargados automáticamente'}
                          {estadoSolicitante === 'nuevo' && 'No está registrado: complete los datos para agregarlo como nuevo'}
                        </span>
                      )}

                      {fila('Nombre:', <input type="text" value={formData.nombre_solicitante}
                        disabled={estadoSolicitante !== 'nuevo'}
                        onInput={(e) => setCampo('nombre_solicitante', e.target.value)}
                        style={{ ...inputStyle, ...(estadoSolicitante !== 'nuevo' ? inputDeshabilitado : {}) }} />)}
                      {fila('Email:', <input type="email" value={formData.email}
                        disabled={estadoSolicitante !== 'nuevo'}
                        onInput={(e) => setCampo('email', e.target.value)}
                        style={{ ...inputStyle, ...(estadoSolicitante !== 'nuevo' ? inputDeshabilitado : {}) }} />)}
                      {fila('Teléfono:', <input type="text" value={formData.telefono} maxLength={20}
                        disabled={estadoSolicitante !== 'nuevo'}
                        onInput={(e) => setCampo('telefono', e.target.value)}
                        style={{ ...inputStyle, ...(estadoSolicitante !== 'nuevo' ? inputDeshabilitado : {}) }} />)}
                    </>
                  ) : (
                    <>
                      {fila('DNI:', <span>{expedienteSeleccionado.solicitante?.dni || '-'}</span>)}
                      {fila('Código Modular:', <span>{expedienteSeleccionado.solicitante?.codigo_modular || '-'}</span>)}
                      {fila('Nombre:', <span style={{ fontWeight: '600' }}>{expedienteSeleccionado.solicitante?.nombre_solicitante || '-'}</span>)}
                      {expedienteSeleccionado.solicitante?.email &&
                        fila('Email:', <span>{expedienteSeleccionado.solicitante.email}</span>)}
                      {expedienteSeleccionado.solicitante?.telefono &&
                        fila('Teléfono:', <span>{expedienteSeleccionado.solicitante.telefono}</span>)}
                    </>
                  )}
                </div>
              </div>

              {/* Documento y Asunto */}
              <div className="seccion-impresion" style={{ marginBottom: '28px' }}>
                <h3 style={{
                  margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600',
                  color: colores.primario, borderBottom: `2px solid ${colores.fondo}`, paddingBottom: '8px'
                }}>
                  DOCUMENTO
                </h3>
                <div style={{ display: 'grid', gap: '10px', fontSize: '14px' }}>
                  {modoEdicion ? (
                    <>
                      {fila('Tipo:',       
                        <select
                          value={formData.documento_id}
                          onChange={(e) => setFormData({ ...formData, documento_id: e.target.value, asunto_id: '' })}
                          style={inputStyle}
                        >
                          <option value="">Seleccione tipo de documento</option>
                          {documentos.map((d) => (
                            <option key={docId(d)} value={docId(d)}>{docNombre(d)}</option>
                          ))}
                        </select>
                      )}
                      {fila('Asunto:',
                        <select
                          value={formData.asunto_id}
                          onChange={(e) => setCampo('asunto_id', e.target.value)}
                          disabled={!formData.documento_id}
                          style={inputStyle}
                        >
                          <option value="">
                            {formData.documento_id ? 'Seleccione asunto' : 'Primero elija el tipo'}
                          </option>
                          {asuntosDelDocumento.map((a) => (
                            <option key={a.id_asunto} value={a.id_asunto}>{a.nombre_asunto}</option>
                          ))}
                        </select>
                      )}
                    </>
                  ) : (
                    <>
                      {fila('Tipo:', <span>{tipoDocumentoNombre}</span>)}
                      {fila('Asunto:', <span style={{ fontWeight: '600' }}>{expedienteSeleccionado.asunto?.nombre_asunto || '-'}</span>)}
                    </>
                  )}
                </div>
              </div>

              {/* Observaciones */}
              <div className="seccion-impresion" style={{ marginBottom: '28px' }}>
                <h3 style={{ 
                  margin: '0 0 16px 0',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: colores.primario,
                  borderBottom: `2px solid ${colores.fondo}`,
                  paddingBottom: '8px'
                }}>
                  ATENCIÓN ACTUAL
                </h3>
                {modoEdicion ? (
                  <textarea
                    value={formData.observaciones}
                    onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                    placeholder="Escriba las observaciones del expediente..."
                    style={{
                      width: '100%',
                      minHeight: '100px',
                      padding: '12px',
                      border: `2px solid ${colores.fondo}`,
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontFamily: 'inherit',
                      outline: 'none',
                      resize: 'vertical'
                    }}
                  />
                ) : (
                  <div style={{
                    padding: '16px',
                    backgroundColor: colores.fondo,
                    borderRadius: '8px',
                    borderLeft: `4px solid ${estadoConfig[expedienteSeleccionado.estado]?.color || colores.texto}`,
                    minHeight: '60px'
                  }}>
                    <p style={{ 
                      margin: '0',
                      color: colores.texto,
                      lineHeight: '1.6',
                      fontSize: '14px'
                    }}>
                      {expedienteSeleccionado.observaciones || 'Sin observaciones registradas'}
                    </p>
                  </div>
                )}
              </div>

              {/* Pie de página para impresión */}
              <div style={{ 
                marginTop: '48px',
                paddingTop: '20px',
                borderTop: '2px solid #ddd',
                fontSize: '11px',
                color: '#666',
                textAlign: 'center'
              }}>
                <p style={{ margin: '0' }}>
                  Documento generado el {new Date().toLocaleDateString('es-PE', { 
                    day: '2-digit', 
                    month: 'long', 
                    year: 'numeric'
                  })} a las {new Date().toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {/* Botones de acción - NO SE IMPRIMEN */}
            <div 
              className="no-print"
              style={{ 
                display: 'flex', 
                gap: '12px', 
                padding: '24px 32px',
                borderTop: `1px solid ${colores.fondo}`,
                flexWrap: 'wrap'
              }}
            >
              {modoEdicion ? (
                <>
                  <button
                  onClick={editarExpediente}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: colores.exito,
                    color: colores.blanco,
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'opacity 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
                  onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                >
                  <IconGuardar /> Guardar Cambios
                </button>

                <button
                  onClick={cancelarEdicion}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: colores.blanco,
                    color: colores.texto,
                    border: `2px solid ${colores.fondo}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'border-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = colores.texto}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = colores.fondo}
                >
                  <IconCancelar /> Cancelar
                </button>
                </>
              ) : (
                <>
                  <button
                    onClick={editarExpediente}
                    title="Editar expediente"
                    aria-label="Editar expediente"
                    style={{
                      width: '44px', height: '44px',
                      backgroundColor: colores.secundario,
                      color: colores.blanco,
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = colores.primario}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = colores.secundario}
                  >
                    <IconEditar />
                  </button>

                  <button
                    onClick={borrarExpediente}
                    title="Borrar expediente"
                    aria-label="Borrar expediente"
                    style={{
                      width: '44px', height: '44px',
                      backgroundColor: colores.error,
                      color: colores.blanco,
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
                    onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                  >
                    <IconEliminar />
                  </button>

                  <button
                    onClick={imprimirExpediente}
                    title="Imprimir expediente"
                    aria-label="Imprimir expediente"
                    style={{
                      width: '44px', height: '44px',
                      backgroundColor: colores.blanco,
                      color: colores.texto,
                      border: `2px solid ${colores.fondo}`,
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'border-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = colores.texto}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = colores.fondo}
                  >
                    <IconImprimir />
                  </button>
                </>
              )}
            </div>
          </div>
          <CargoRecepcion
            numExpediente={expedienteSeleccionado.num_expediente}
            fechaRecepcion={formatearFecha(expedienteSeleccionado.fecha_recepcion)}
            solicitante={expedienteSeleccionado.solicitante}
            asunto={expedienteSeleccionado.asunto?.nombre_asunto}
            receptor={expedienteSeleccionado.receptor}
            codigoSeguimiento={expedienteSeleccionado.firma_ruta}
            fechaLimite={
              expedienteSeleccionado.fecha_recepcion
                ? calcularFechaLimite(expedienteSeleccionado.fecha_recepcion, 10)
                : '-'
            }
          />
        </>
      )}
    </div>
  );
}