/** @jsxImportSource preact */
import { useState, useEffect } from 'preact/hooks';
import { contarDiasHabiles } from '../../../utils/diasHabiles';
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

const IconImprimir = () => (
  <Icon>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </Icon>
);

const IconNuevo = () => (
  <Icon>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Icon>
);

const IconCancelar = () => (
  <Icon>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);

const IconRegistrar = () => (
  <Icon>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <polyline points="9 15 11 17 15 13" />
  </Icon>
);

const IconCheckCirculo = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="8 12 11 15 16 9" />
  </Icon>
);

const IconErrorCirculo = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </Icon>
);

const IconUsuario = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Icon>
);

const IconUsuarios = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Icon>
);

const IconCaja = ({ size = 64 }) => (
  <Icon size={size}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </Icon>
);

const IconCarpeta = ({ size = 14 }) => (
  <Icon size={size}>
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </Icon>
);
export default function EntregaModule() {
  const [searchValue, setSearchValue] = useState('');
  const [expediente, setExpediente] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [deliveryData, setDeliveryData] = useState({
    dniRecoge: '',
    tipoRecogida: 'titular',
    nombreAutorizado: '',
    dniAutorizado: '',
    documentoAutorizacion: null,
    observaciones: ''
  });
  const [showVoucher, setShowVoucher] = useState(false);
  const [voucherData, setVoucherData] = useState(null);

  const API_URL = 'https://sistemaugel-actas-backend.onrender.com/api';

  // Cargar usuario desde sessionStorage (IGUAL QUE EN ATENCIONMODULE)
  useEffect(() => {
    const usuarioGuardado = sessionStorage.getItem('usuario');
    if (usuarioGuardado) {
      try {
        const usuario = JSON.parse(usuarioGuardado);
        setUsuarioActual(usuario);
        console.log('✅ Usuario cargado desde sessionStorage:', usuario);
      } catch (error) {
        console.error('❌ Error al parsear usuario:', error);
      }
    } else {
      console.warn('⚠️ No hay usuario en sessionStorage');
    }
  }, []);

  // Función para formatear fechas sin problemas de zona horaria
  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    // Extraer los componentes de la fecha directamente del string
    // Esto evita problemas de zona horaria
    const fechaStr = fecha.split('T')[0]; // Obtener solo YYYY-MM-DD
    const [year, month, day] = fechaStr.split('-');
    return `${day}/${month}/${year}`;
  };

  // Función para obtener el nombre del usuario
  const obtenerNombreUsuario = () => {
    if (!usuarioActual) return 'Funcionario UGEL';
    return usuarioActual.usuario || usuarioActual.nombre || 'Funcionario UGEL';
  };

  // Limpiar mensajes después de 5 segundos
  const clearMessages = () => {
    setTimeout(() => {
      setError('');
      setSuccessMessage('');
    }, 5000);
  };

  const buscarExpediente = async () => {
    if (!searchValue.trim()) {
      setError('Por favor, ingrese un número de expediente o código de seguimiento');
      clearMessages();
      return;
    }

    setLoading(true);
    setError('');
    setExpediente(null);

    try {
      // Obtener todos los expedientes y buscar localmente
      const response = await fetch(`${API_URL}/expedientes`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Error al cargar expedientes');
      }
      
      const expedientes = await response.json();
      
      // Buscar por número de expediente o código de seguimiento
      const found = expedientes.find(exp => 
        exp.num_expediente === searchValue || 
        exp.firma_ruta === searchValue
      );
      
      if (!found) {
        throw new Error('Expediente no encontrado. Verifique el número o código ingresado.');
      }
      
      if (found.estado !== 'LISTO PARA ENTREGA') {
        setError(`Este expediente está en estado: ${found.estado}. Solo se pueden entregar expedientes con estado "LISTO PARA ENTREGA".`);
        clearMessages();
        return;
      }
      const sol = found.solicitante;
      setDeliveryData({
        dniRecoge: '',
        tipoRecogida: !sol.dni && sol.codigo_modular ? 'tercero' : 'titular',
        nombreAutorizado: '',
        dniAutorizado: '',
        documentoAutorizacion: null,
        observaciones: ''
      });
      setExpediente(found);
      setSuccessMessage('¡Expediente encontrado! Puede proceder con la entrega.');
      clearMessages();
      
    } catch (err) {
      setError(err.message || 'Error al buscar el expediente. Intente nuevamente.');
      clearMessages();
    } finally {
      setLoading(false);
    }
  };

  const calcularTiempoAtencion = () => {
  if (!expediente || !expediente.fecha_recepcion) return 0;
  return contarDiasHabiles(expediente.fecha_recepcion);
  };

  const validarDNI = (dni) => {
    return /^\d{8}$/.test(dni);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setError('Solo se permiten archivos PDF para el documento de autorización');
        clearMessages();
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB
        setError('El archivo no debe superar los 5MB');
        clearMessages();
        e.target.value = '';
        return;
      }
      setDeliveryData({...deliveryData, documentoAutorizacion: file});
    }
  };
  const dniRaw = String(expediente?.solicitante?.dni ?? '').trim();
  const dniSolicitante = dniRaw ? dniRaw.padStart(8, '0') : ''; // por si la BD perdió un cero inicial
  const tieneDni = /^\d{8}$/.test(dniSolicitante);
  const codigoModular = expediente?.solicitante?.codigo_modular;
  const esInstitucion = !tieneDni && !!codigoModular;

  const registrarEntrega = async () => {
    // Validaciones según tipo de recogida
    if (deliveryData.tipoRecogida === 'titular') {
      if (!deliveryData.dniRecoge.trim()) {
        setError('Ingrese el DNI del titular que recoge el documento');
        clearMessages();
        return;
      }

      if (!validarDNI(deliveryData.dniRecoge)) {
        setError('El DNI debe tener exactamente 8 dígitos numéricos');
        clearMessages();
        return;
      }

      if (!tieneDni || deliveryData.dniRecoge !== dniSolicitante) {
        setError(tieneDni
          ? 'El DNI no coincide con el del solicitante. Si recoge otra persona, seleccione "Tercero Autorizado".'
          : 'El solicitante no tiene un DNI válido registrado. Corrija su registro antes de entregar como titular.');
        clearMessages();
        return;
      }
    }

    if (deliveryData.tipoRecogida === 'tercero') {
      if (!deliveryData.nombreAutorizado.trim()) {
        setError('Ingrese el nombre completo del tercero autorizado');
        clearMessages();
        return;
      }
      if (!deliveryData.dniAutorizado.trim()) {
        setError('Ingrese el DNI del tercero autorizado');
        clearMessages();
        return;
      }
      if (!validarDNI(deliveryData.dniAutorizado)) {
        setError('El DNI del autorizado debe tener exactamente 8 dígitos numéricos');
        clearMessages();
        return;
      }
    }

    // Verificar usuario (IGUAL QUE EN ATENCIONMODULE)
    const nombreUsuario = usuarioActual?.usuario || usuarioActual?.nombre;
    
    if (!nombreUsuario) {
      console.log('Usuario actual:', usuarioActual); // Debug
      alert('Error: No se pudo identificar el usuario. Por favor, inicie sesión nuevamente.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Crear FormData para enviar archivo
      const formData = new FormData();
      formData.append('expediente_id', expediente.id_expediente);
      formData.append('tipo_recogida', deliveryData.tipoRecogida);
      
      // Para titular: solo enviar dniRecoge
      if (deliveryData.tipoRecogida === 'titular') {
        formData.append('dni_recoge', deliveryData.dniRecoge);
      }
      
      // Para tercero: enviar datos del tercero
      if (deliveryData.tipoRecogida === 'tercero') {
        formData.append('nombre_autorizado', deliveryData.nombreAutorizado);
        formData.append('dni_autorizado', deliveryData.dniAutorizado);
        // El dni_recoge será el mismo que el dniAutorizado para terceros
        formData.append('dni_recoge', deliveryData.dniAutorizado);
        if (deliveryData.documentoAutorizacion) {
          formData.append('documento_autorizacion', deliveryData.documentoAutorizacion);
        }
      }
      
      if (deliveryData.observaciones) {
        formData.append('observaciones', deliveryData.observaciones);
      }
      
      // Enviar el nombre del usuario actual automáticamente
      formData.append('entregado_por', nombreUsuario);
      formData.append('usuario', nombreUsuario); 

      console.log('📤 Enviando entrega con funcionario:', nombreUsuario);

      // Registrar entrega en la nueva tabla
      const response = await fetch(`${API_URL}/entregas`, {
        method: 'POST',
        headers: {
          'X-Usuario': nombreUsuario        // <- NUEVO
        },
        body: formData,
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Error al registrar la entrega');
      }

      const entregaData = await response.json();

      // Generar datos del voucher
      const fechaEntrega = new Date();
      const voucher = {
        idEntrega: entregaData.data.id_entrega,
        expediente: expediente.num_expediente,
        codigo: expediente.firma_ruta,
        fechaRecepcion: formatearFecha(expediente.fecha_recepcion),
        fechaEntrega: (() => {
          const año = fechaEntrega.getFullYear();
          const mes = String(fechaEntrega.getMonth() + 1).padStart(2, '0');
          const dia = String(fechaEntrega.getDate()).padStart(2, '0');
          return formatearFecha(`${año}-${mes}-${dia}`);
        })(),
        horaEntrega: fechaEntrega.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
        tiempoAtencion: calcularTiempoAtencion(),
        solicitante: expediente.solicitante,
        asunto: expediente.asunto,
        tipoRecogida: deliveryData.tipoRecogida,
        dniRecoge: deliveryData.tipoRecogida === 'titular' ? deliveryData.dniRecoge : deliveryData.dniAutorizado,
        dniRecibe: deliveryData.tipoRecogida === 'titular' ? deliveryData.dniRecoge : deliveryData.dniAutorizado,
        nombreAutorizado: deliveryData.nombreAutorizado,
        observaciones: deliveryData.observaciones,
        entregadoPor: nombreUsuario
      };

      setVoucherData(voucher);
      setShowVoucher(true);
      setSuccessMessage('¡Entrega registrada exitosamente!');
      
    } catch (err) {
      console.error('Error completo:', err);
      setError(err.message || 'Error al registrar la entrega. Intente nuevamente.');
      clearMessages();
    } finally {
      setLoading(false);
    }
  };

  const reiniciar = () => {
    setSearchValue('');
    setExpediente(null);
    setError('');
    setSuccessMessage('');
    setDeliveryData({
      dniRecoge: '',
      tipoRecogida: 'titular',
      nombreAutorizado: '',
      dniAutorizado: '',
      documentoAutorizacion: null,
      observaciones: ''
    });
    setShowVoucher(false);
    setVoucherData(null);
  };

  const imprimirVoucher = () => {
    window.print();
  };

  // Estilos para impresión optimizados para A4
  const printStyles = `
    @media print {
      @page {
        size: A4;
        margin: 10mm;
      }
      
      body * {
        visibility: hidden;
      }
      
      .voucher-print, .voucher-print * {
        visibility: visible;
      }
      
      .voucher-print {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
      
      .no-print {
        display: none !important;
      }
      
      .voucher-container {
        box-shadow: none !important;
        border: 2px solid #000 !important;
        page-break-inside: avoid;
      }
      
      .logo-institucional {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  `;

  if (showVoucher && voucherData) {
    return (
      <>
        <style>{printStyles}</style>
        <div style={{ padding: '20px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
          <div className="voucher-print" style={{ maxWidth: '190mm', margin: '0 auto', backgroundColor: '#ffffff', padding: '15mm', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            
            {/* Voucher mejorado con logo */}
            <div className="voucher-container" style={{ border: '3px solid #083f8f', padding: '20px', marginBottom: '20px', backgroundColor: '#ffffff' }}>
              
              {/* Encabezado institucional con logo */}
              <div style={{ textAlign: 'center', marginBottom: '20px', borderBottom: '3px double #083f8f', paddingBottom: '12px' }}>
                {/* Logo institucional */}
                <div style={{ marginBottom: '8px' }}>
                  <img 
                    src="/logo.png" 
                    alt="Logo UGEL" 
                    className="logo-institucional"
                    style={{ 
                      width: '70px', 
                      height: '70px', 
                      margin: '0 auto',
                      display: 'block',
                      objectFit: 'contain'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  <div style={{ 
                    width: '70px', 
                    height: '70px', 
                    margin: '0 auto', 
                    backgroundColor: '#083f8f', 
                    borderRadius: '50%', 
                    display: 'none', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: '#fff', 
                    fontSize: '20px', 
                    fontWeight: 'bold' 
                  }}>
                    UGEL
                  </div>
                </div>
                
                <h2 style={{ color: '#083f8f', margin: '0 0 4px 0', fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase', lineHeight: '1.2' }}>
                  Unidad de Gestión Educativa Local Santa
                </h2>
                <h3 style={{ color: '#0ea5d7', margin: '3px 0', fontSize: '14px', fontWeight: '600' }}>
                  Área de Actas y Certificados
                </h3>
                <h1 style={{ color: '#dc2626', margin: '8px 0 0 0', fontSize: '16px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                  CARGO DE ENTREGA DE DOCUMENTO
                </h1>
              </div>

              {/* Información del expediente */}
              <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderRadius: '4px', marginBottom: '12px', border: '1px solid #e5e7eb' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <p style={{ margin: '3px 0', color: '#6b7280', fontSize: '10px', fontWeight: '600' }}>N° EXPEDIENTE</p>
                    <p style={{ margin: '0', color: '#111827', fontSize: '14px', fontWeight: 'bold' }}>{voucherData.expediente}</p>
                  </div>
                  <div>
                    <p style={{ margin: '3px 0', color: '#6b7280', fontSize: '10px', fontWeight: '600' }}>CÓDIGO DE SEGUIMIENTO</p>
                    <p style={{ margin: '0', color: '#111827', fontSize: '12px', fontWeight: 'bold', fontFamily: 'monospace' }}>{voucherData.codigo}</p>
                  </div>
                </div>
              </div>

              {/* Fechas y tiempo */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <p style={{ margin: '0 0 3px 0', color: '#6b7280', fontSize: '9px', fontWeight: '600' }}>FECHA RECEPCIÓN</p>
                  <p style={{ margin: '0', color: '#374151', fontSize: '12px', fontWeight: 'bold' }}>{voucherData.fechaRecepcion}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 3px 0', color: '#6b7280', fontSize: '9px', fontWeight: '600' }}>FECHA ENTREGA</p>
                  <p style={{ margin: '0', color: '#374151', fontSize: '12px', fontWeight: 'bold' }}>{voucherData.fechaEntrega}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 3px 0', color: '#6b7280', fontSize: '9px', fontWeight: '600' }}>TIEMPO DE ATENCIÓN</p>
                  <p style={{ margin: '0', color: voucherData.tiempoAtencion > 10 ? '#dc2626' : '#10b981', fontSize: '14px', fontWeight: 'bold' }}>
                    {voucherData.tiempoAtencion} días hábiles
                  </p>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed #d1d5db', margin: '12px 0' }}></div>

              {/* Datos del solicitante */}
              <div style={{ marginBottom: '12px' }}>
                <h4 style={{ color: '#083f8f', marginBottom: '6px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Datos del Solicitante
                </h4>
                <div style={{ paddingLeft: '8px', fontSize: '11px' }}>
                  <p style={{ margin: '3px 0', color: '#374151' }}>
                    <strong>Nombre:</strong> {voucherData.solicitante.nombre_solicitante}
                  </p>
                  <p style={{ margin: '3px 0', color: '#374151' }}>
                    <strong>DNI/Código:</strong> {voucherData.solicitante.dni || voucherData.solicitante.codigo_modular}
                  </p>
                  <p style={{ margin: '3px 0', color: '#374151' }}>
                    <strong>Tipo:</strong> {voucherData.solicitante.nombre_tipo || 'No especificado'}
                  </p>
                </div>
              </div>

              {/* Documento entregado */}
              <div style={{ marginBottom: '12px', backgroundColor: '#fef3c7', padding: '8px', borderRadius: '4px', border: '1px solid #fbbf24' }}>
                <h4 style={{ color: '#92400e', marginBottom: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Documento Entregado
                </h4>
                <p style={{ margin: '0', color: '#78350f', fontSize: '11px', fontWeight: '600' }}>
                  {voucherData.asunto.nombre_asunto}
                </p>
              </div>

              <div style={{ borderTop: '1px dashed #d1d5db', margin: '12px 0' }}></div>

              {/* Recibido por */}
              <div style={{ marginBottom: '15px' }}>
                <h4 style={{ color: '#083f8f', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Recibido Por
                </h4>
                <div style={{ paddingLeft: '8px' }}>
                  <div style={{ marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                    ☑ {voucherData.tipoRecogida === 'titular'
                      ? 'Titular'
                      : !voucherData.solicitante.dni && voucherData.solicitante.codigo_modular
                        ? 'Representante de la I.E.'
                        : 'Tercero Autorizado'}
                  </div>
                  
                  {voucherData.tipoRecogida === 'tercero' && (
                    <div style={{ backgroundColor: '#fef3c7', padding: '6px', borderRadius: '4px', marginBottom: '6px' }}>
                      <p style={{ margin: '3px 0', color: '#78350f', fontSize: '10px' }}>
                        <strong>Nombre del autorizado:</strong> {voucherData.nombreAutorizado}
                      </p>
                    </div>
                  )}
                  
                  <p style={{ margin: '8px 0 3px 0', color: '#374151', fontSize: '11px' }}>
                    <strong>DNI de quien recibe:</strong> {voucherData.dniRecibe}
                  </p>
                  
                  <div style={{ marginTop: '20px', marginBottom: '8px' }}>
                    <div style={{ borderBottom: '2px solid #000', width: '60%', margin: '0 auto' }}></div>
                    <p style={{ textAlign: 'center', margin: '6px 0 0 0', fontSize: '10px', color: '#6b7280', fontStyle: 'italic' }}>
                      Firma y Huella
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed #d1d5db', margin: '12px 0' }}></div>

              {/* Entregado por */}
              <div style={{ marginBottom: '12px' }}>
                <h4 style={{ color: '#083f8f', marginBottom: '6px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Entregado Por
                </h4>
                <div style={{ paddingLeft: '8px', fontSize: '11px' }}>
                  <p style={{ margin: '3px 0', color: '#374151' }}>
                    <strong>Fecha:</strong> {voucherData.fechaEntrega} &nbsp;|&nbsp; <strong>Hora:</strong> {voucherData.horaEntrega}
                  </p>
                  <p style={{ margin: '3px 0', color: '#374151' }}>
                    <strong>Funcionario:</strong> {voucherData.entregadoPor}
                  </p>
                </div>
              </div>

              {voucherData.observaciones && (
                <>
                  <div style={{ borderTop: '1px dashed #d1d5db', margin: '12px 0' }}></div>
                  <div style={{ marginBottom: '12px' }}>
                    <h4 style={{ color: '#083f8f', marginBottom: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      Observaciones
                    </h4>
                    <p style={{ margin: '0', color: '#374151', fontSize: '10px', paddingLeft: '8px', fontStyle: 'italic' }}>
                      {voucherData.observaciones}
                    </p>
                  </div>
                </>
              )}

              {/* Pie de página */}
              <div style={{ borderTop: '2px double #083f8f', paddingTop: '10px', textAlign: 'center' }}>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ border: '2px dashed #6b7280', padding: '8px', display: 'inline-block', borderRadius: '4px' }}>
                    <p style={{ margin: '0', color: '#6b7280', fontSize: '10px', fontWeight: '600' }}>
                        SELLO DE LA UGEL                                   
                    </p>
                  </div>
                </div>
                <p style={{ margin: '3px 0', color: '#6b7280', fontSize: '9px' }}>
                  Este documento certifica la entrega del trámite especificado
                </p>
                <p style={{ margin: '3px 0', color: '#6b7280', fontSize: '8px', fontStyle: 'italic' }}>
                  ID de Registro: #{voucherData.idEntrega}
                </p>
              </div>
            </div>

            {/* Nota de copias */}
            <div className="no-print" style={{ textAlign: 'center', fontSize: '12px', color: '#6b7280', marginBottom: '20px', fontStyle: 'italic' }}>
              <p style={{ margin: '5px 0' }}>Consejo: Imprima dos copias</p>
              <p style={{ margin: '5px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <span style={{ color: '#10b981', display: 'inline-flex' }}><IconCheckCirculo size={14} /></span>
                Una copia para el solicitante
                <span style={{ margin: '0 6px' }}>|</span>
                <span style={{ display: 'inline-flex' }}><IconCarpeta /></span>
                Una copia para archivo UGEL
              </p>
            </div>

            {/* Botones de acción */}
            <div className="no-print" style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
              <button
                onClick={imprimirVoucher}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#083f8f',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#062b66'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#083f8f'}
              >
                <IconImprimir /> Imprimir Cargo
              </button>

              <button
                onClick={reiniciar}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#10b981'}
              >
                <IconNuevo /> Nueva Entrega
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
        padding: '24px'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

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
                marginBottom: '8px',
                textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
              }}>
                Constancia de Recojo
              </h1>
              <p style={{ fontSize: '15px', opacity: 0.95 }}>
                Verificación de identidad y registro de conformidad del solicitante
              </p>
            </div>
          </div>

          {/* Usuario Actual */}
          {usuarioActual && (
            <div style={{
              marginTop: '16px',
              padding: '8px 12px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: '6px',
              display: 'inline-block'
            }}>
              <p style={{ fontSize: '14px', color: '#ffffff', margin: 0 }}>
                Usuario: <strong>{usuarioActual.usuario || usuarioActual.nombre}</strong>
              </p>
            </div>
          )}
        </div>

        {/* Mensajes de error y éxito */}
       {error && (
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#fee2e2', 
            border: '2px solid #dc2626', 
            borderRadius: '6px', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ color: '#dc2626', display: 'inline-flex' }}>
            <IconErrorCirculo size={22} />
          </span>
            <p style={{ color: '#dc2626', margin: 0, fontWeight: '600', flex: 1 }}>{error}</p>
          </div>
        )}

        {successMessage && (
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#d1fae5', 
            border: '2px solid #10b981', 
            borderRadius: '6px', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ color: '#10b981', display: 'inline-flex' }}>
              <IconCheckCirculo size={22} />
            </span>
            <p style={{ color: '#047857', margin: 0, fontWeight: '600', flex: 1 }}>{successMessage}</p>
          </div>
        )}

        {/* Búsqueda mejorada */}
        <div style={{ marginBottom: '30px', backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '10px', fontSize: '16px' }}>
            Buscar Expediente "Listo para Entregar"
          </label>
          <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '10px' }}>
            Ingrese el número de expediente o el código de seguimiento
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              value={searchValue}
              onInput={(e) => setSearchValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && buscarExpediente()}
              placeholder="Ej: 2024-0001 o UGEL-2024-0001-ABCD"
              style={{ 
                flex: 1, 
                padding: '12px', 
                border: '2px solid #d1d5db', 
                borderRadius: '6px', 
                fontSize: '14px',
                transition: 'border-color 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#083f8f'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
            <button
              onClick={buscarExpediente}
              disabled={loading}
              style={{
                padding: '12px 24px',
                backgroundColor: loading ? '#9ca3af' : '#083f8f',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
                minWidth: '120px',
                transition: 'background-color 0.3s',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#062b66')}
              onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#083f8f')}
            >
              {loading ? 'Buscando...' : <><IconBuscar /> Buscar</>}
            </button>
          </div>
        </div>

        {/* Expediente encontrado */}
        {expediente && (
          <>
            {/* Información del expediente */}
            <div style={{ 
              borderTop: '3px dashed #d1d5db', 
              paddingTop: '25px', 
              marginBottom: '25px',
              backgroundColor: '#f0fdf4',
              padding: '20px',
              borderRadius: '8px',
              border: '2px solid #10b981'
            }}>
              <h3 style={{ color: '#083f8f', marginBottom: '15px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                INFORMACIÓN DEL EXPEDIENTE
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
                <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                  <p style={{ margin: '0 0 5px 0', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>N° EXPEDIENTE</p>
                  <p style={{ margin: '0', color: '#111827', fontSize: '16px', fontWeight: 'bold' }}>{expediente.num_expediente}</p>
                </div>
                
                <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                  <p style={{ margin: '0 0 5px 0', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>ESTADO</p>
                  <p style={{ margin: '0', color: '#10b981', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                    {expediente.estado}
                  </p>
                </div>
                
                <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                  <p style={{ margin: '0 0 5px 0', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>SOLICITANTE</p>
                  <p style={{ margin: '0', color: '#111827', fontSize: '14px', fontWeight: 'bold' }}>{expediente.solicitante.nombre_solicitante}</p>
                </div>
                
                <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                  <p style={{ margin: '0 0 5px 0', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>DNI / CÓDIGO</p>
                  <p style={{ margin: '0', color: '#111827', fontSize: '14px', fontWeight: 'bold' }}>
                    {expediente.solicitante.dni || expediente.solicitante.codigo_modular}
                  </p>
                </div>
              </div>
              
              <div style={{ marginTop: '15px', backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                <p style={{ margin: '0 0 5px 0', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>DOCUMENTO A ENTREGAR</p>
                <p style={{ margin: '0', color: '#111827', fontSize: '14px', fontWeight: 'bold' }}>{expediente.asunto.nombre_asunto}</p>
              </div>
            </div>

            {/* Formulario de entrega */}
            <div style={{ 
              borderTop: '3px dashed #d1d5db', 
              paddingTop: '25px', 
              marginBottom: '25px',
              backgroundColor: '#fef3c7',
              padding: '20px',
              borderRadius: '8px',
              border: '2px solid #fbbf24'
            }}>
              <h3 style={{ color: '#083f8f', marginBottom: '20px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                VERIFICACIÓN DE IDENTIDAD
              </h3>
              
              {/* Tipo de recogida */}
              {esInstitucion && (
                <p style={{ backgroundColor: '#e0f2fe', padding: '12px', borderRadius: '6px', fontSize: '14px' }}>
                  Institución educativa (código modular <strong>{codigoModular}</strong>). Registre al representante que recoge.
                </p>
              )}
              {!esInstitucion && (
              <div style={{ marginBottom: '20px', backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px' }}>
                <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '12px', fontSize: '14px' }}>
                  ¿Quién recoge el documento?
                </label>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  <label style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    padding: '10px 15px',
                    borderRadius: '6px',
                    border: deliveryData.tipoRecogida === 'titular' ? '2px solid #083f8f' : '2px solid #d1d5db',
                    backgroundColor: deliveryData.tipoRecogida === 'titular' ? '#eff6ff' : '#ffffff',
                    flex: '1 1 200px',
                    transition: 'all 0.3s'
                  }}>
                    <input
                      type="radio"
                      name="tipoRecogida"
                      value="titular"
                      checked={deliveryData.tipoRecogida === 'titular'}
                      onChange={(e) => setDeliveryData({
                        ...deliveryData, 
                        tipoRecogida: e.target.value, 
                        nombreAutorizado: '', 
                        dniAutorizado: '',
                        documentoAutorizacion: null
                      })}
                      style={{ marginRight: '10px', width: '18px', height: '18px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <IconUsuario /> Titular
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>El solicitante recoge personalmente</div>
                    </div>
                  </label>
                  
                  <label style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    padding: '10px 15px',
                    borderRadius: '6px',
                    border: deliveryData.tipoRecogida === 'tercero' ? '2px solid #083f8f' : '2px solid #d1d5db',
                    backgroundColor: deliveryData.tipoRecogida === 'tercero' ? '#eff6ff' : '#ffffff',
                    flex: '1 1 200px',
                    transition: 'all 0.3s'
                  }}>
                    <input
                      type="radio"
                      name="tipoRecogida"
                      value="tercero"
                      checked={deliveryData.tipoRecogida === 'tercero'}
                      onChange={(e) => setDeliveryData({...deliveryData, tipoRecogida: e.target.value})}
                      style={{ marginRight: '10px', width: '18px', height: '18px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <IconUsuarios /> Tercero Autorizado
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Otra persona con autorización</div>
                    </div>
                  </label>
                </div>
              </div>
            )}
              {/* DNI de quien recoge - SOLO PARA TITULAR */}
              {deliveryData.tipoRecogida === 'titular' && (
                <div style={{ marginBottom: '20px', backgroundColor: '#ffffff', padding: '15px', borderRadius: '6px' }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
                    DNI del titular que recoge: <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={deliveryData.dniRecoge}
                    onInput={(e) => setDeliveryData({
                      ...deliveryData,
                      dniRecoge: e.target.value.replace(/\D/g, '').slice(0, 8),
                      identidadVerificada: false
                    })}
                    maxLength={8}
                    placeholder="Ingrese 8 dígitos"
                    style={{ width: '100%', padding: '12px', border: '2px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}
                  />

                  {tieneDni && deliveryData.dniRecoge.length === 8 && (
                    <p style={{ margin: '8px 0 0', fontWeight: '600', fontSize: '13px',
                                color: deliveryData.dniRecoge === dniSolicitante ? '#047857' : '#dc2626' }}>
                      {deliveryData.dniRecoge === dniSolicitante
                        ? '✓ El DNI coincide con el del solicitante'
                        : '✗ El DNI no coincide con el del solicitante'}
                    </p>
                  )}
                </div>
              )}

              {/* Datos del tercero autorizado - SOLO PARA TERCERO */}
              {deliveryData.tipoRecogida === 'tercero' && (
                <div style={{ 
                  backgroundColor: '#ffffff', 
                  padding: '20px', 
                  borderRadius: '8px', 
                  marginTop: '15px',
                  border: '2px solid #f59e0b'
                }}>
                  <h4 style={{ color: '#92400e', marginBottom: '15px', fontSize: '16px', fontWeight: 'bold' }}>
                    {esInstitucion ? 'Datos del Representante de la I.E.' : 'Datos del Tercero Autorizado'}
                  </h4>
                  
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
                      Nombre completo: <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={deliveryData.nombreAutorizado}
                      onInput={(e) => setDeliveryData({...deliveryData, nombreAutorizado: e.target.value})}
                      placeholder="Nombres y apellidos completos"
                      style={{ 
                        width: '100%', 
                        padding: '12px', 
                        border: '2px solid #d1d5db', 
                        borderRadius: '6px',
                        fontSize: '14px',
                        transition: 'border-color 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#f59e0b'}
                      onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
                      DNI del tercero autorizado: <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={deliveryData.dniAutorizado}
                      onInput={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                        setDeliveryData({...deliveryData, dniAutorizado: value});
                      }}
                      maxLength={8}
                      placeholder="Ingrese 8 dígitos"
                      style={{ 
                        width: '100%', 
                        padding: '12px', 
                        border: '2px solid #d1d5db', 
                        borderRadius: '6px',
                        fontSize: '14px',
                        transition: 'border-color 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#f59e0b'}
                      onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
                      Documento de autorización: <span style={{ color: '#6b7280', fontWeight: 'normal', fontSize: '12px' }}>(Opcional - PDF, máx. 5MB)</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        style={{ 
                          width: '100%', 
                          padding: '12px', 
                          border: '2px dashed #d1d5db', 
                          borderRadius: '6px', 
                          backgroundColor: '#f9fafb',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      />
                      {deliveryData.documentoAutorizacion && (
                        <p style={{ margin: '5px 0 0 0', color: '#10b981', fontSize: '12px', fontWeight: '600' }}>
                          Archivo seleccionado: {deliveryData.documentoAutorizacion.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Información adicional */}
            <div style={{ 
              borderTop: '3px dashed #d1d5db', 
              paddingTop: '25px', 
              marginBottom: '25px'
            }}>
              <h3 style={{ color: '#083f8f', marginBottom: '15px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                INFORMACIÓN ADICIONAL
              </h3>
              
              {/* Mostrar funcionario actual */}
              <div style={{ marginBottom: '15px', backgroundColor: '#e0f2fe', padding: '15px', borderRadius: '6px', border: '2px solid #0ea5d7' }}>
                <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
                  Funcionario que entrega:
                </label>
                <p style={{ margin: '0', color: '#083f8f', fontSize: '18px', fontWeight: 'bold' }}>
                  {usuarioActual?.usuario || usuarioActual?.nombre || 'Usuario actual'}
                </p>
                <p style={{ margin: '8px 0 0 0', color: '#6b7280', fontSize: '12px', fontStyle: 'italic' }}>
                  Este nombre se registrará automáticamente en el cargo de entrega
                </p>
              </div>
              
              <div>
                <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
                  Observaciones de entrega:
                </label>
                <textarea
                  value={deliveryData.observaciones}
                  onInput={(e) => setDeliveryData({...deliveryData, observaciones: e.target.value})}
                  placeholder='Opcional - Ej: "Presentó copia de DNI", "Documento en buen estado", etc.'
                  rows={3}
                  style={{ 
                    width: '100%', 
                    padding: '12px', 
                    border: '2px solid #d1d5db', 
                    borderRadius: '6px', 
                    resize: 'vertical',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#083f8f'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
            </div>

            {/* Botones de acción */}
            <div style={{ 
              borderTop: '3px solid #d1d5db', 
              paddingTop: '25px', 
              display: 'flex', 
              gap: '15px', 
              justifyContent: 'flex-end',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={reiniciar}
                style={{
                  padding: '14px 28px',
                  backgroundColor: '#6b7280',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  transition: 'background-color 0.3s',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
              >
                <IconCancelar /> Cancelar
              </button>

              <button
                onClick={registrarEntrega}
                disabled={loading}
                style={{
                  padding: '14px 28px',
                  backgroundColor: loading ? '#9ca3af' : '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  transition: 'background-color 0.3s',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#059669')}
                onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#10b981')}
              >
                {loading ? '⏳ Procesando...' : <><IconRegistrar /> REGISTRAR ENTREGA Y GENERAR CARGO</>}
              </button>
            </div>
          </>
        )}

        {/* Mensaje informativo cuando no hay expediente */}
        {!expediente && !loading && (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px', 
            color: '#6b7280',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
            border: '2px dashed #d1d5db'
          }}>
            <div style={{ marginBottom: '20px', color: '#9ca3af', display: 'flex', justifyContent: 'center' }}>
              <IconCaja size={64} />
            </div>
            <h3 style={{ color: '#374151', marginBottom: '10px', fontSize: '18px' }}>
              Busque un expediente para comenzar
            </h3>
            <p style={{ margin: '0', fontSize: '14px' }}>
              Ingrese el número de expediente o código de seguimiento en el campo superior
            </p>
          </div>
        )}
      </div>
    </div>
  );
}