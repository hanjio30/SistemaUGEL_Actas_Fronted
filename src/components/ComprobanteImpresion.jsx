// src/components/ComprobanteImpresion.jsx
import { h, render } from 'preact';

const HORARIO = 'Lunes a viernes, de 9:00 a.m. a 1:00 p.m. y de 2:00 p.m. a 4:30 p.m.';
const DIRECCION = 'Av. Los Alcatraces s/n - Nuevo Chimbote - Áncash';
const TELEFONO = '(043) 311252';

const Fila = ({ etiqueta, valor }) => (
    <tr>
        <th>{etiqueta}</th>
        <td>{valor || 'No especificado'}</td>
    </tr>
);

export function HojaComprobante({ expediente, estado, fechaRecepcion, fechaConsulta, dias, diasLimite }) {
    const observado = expediente.estado === 'OBSERVADO';
    const listo = expediente.estado === 'LISTO PARA ENTREGA';
    const entregado = expediente.estado === 'ENTREGADO';

    return (
        <div className="cp-root">
            <style>{estilos}</style>
            <div className="cp-hoja">
                <header className="cp-cabecera">
                    <img src="/logo.png" alt="UGEL Santa" className="cp-logo" />
                    <div className="cp-entidad">
                        <h1>Unidad de Gestión Educativa Local Santa</h1>
                        <p>{DIRECCION}</p>
                        <p>Teléfono: {TELEFONO}</p>
                    </div>
                    <div className="cp-numero">
                        <span>Expediente N°</span>
                        <strong>{expediente.num_expediente || 'N/A'}</strong>
                    </div>
                </header>

                <div className="cp-titulo">
                    <h2>Comprobante de consulta de expediente</h2>
                    <p>Emitido el {fechaConsulta}</p>
                </div>

                <div className="cp-resumen">
                    <div>
                        <span>Estado actual</span>
                        <strong style={{ color: estado.color }}>{estado.label}</strong>
                    </div>
                    <div>
                        <span>Código de seguimiento</span>
                        <strong className="cp-codigo">{expediente.firma_ruta || 'N/A'}</strong>
                    </div>
                    {!entregado && (
                        <div>
                            <span>Tiempo transcurrido</span>
                            <strong>{dias} de {diasLimite} días hábiles</strong>
                        </div>
                    )}
                </div>

                <section>
                    <h3>Datos del solicitante</h3>
                    <table>
                        <tbody>
                            <Fila etiqueta="Nombre" valor={expediente.solicitante?.nombre_solicitante} />
                        </tbody>
                    </table>
                </section>

                <section>
                    <h3>Datos del trámite</h3>
                    <table>
                        <tbody>
                            <Fila etiqueta="Asunto" valor={expediente.asunto?.nombre_asunto} />
                            <Fila etiqueta="Tipo de documento" valor={expediente.asunto?.tipo_documento} />
                            <Fila etiqueta="Fecha de recepción" valor={fechaRecepcion} />
                        </tbody>
                    </table>
                </section>

                {observado && (
                    <div className="cp-aviso">
                        <h4>Observaciones</h4>
                        <p>{expediente.observaciones?.trim() || `Su expediente presenta observaciones. Acérquese a nuestras oficinas en ${DIRECCION} para conocer los detalles.`}</p>
                        <p>Después de subsanarlas, vuelva a presentar su expediente para continuar con el trámite.</p>
                    </div>
                )}

                {listo && (
                    <div className="cp-aviso">
                        <h4>Documento listo para recoger</h4>
                        <p>Presente su DNI original y este comprobante en nuestras oficinas.</p>
                    </div>
                )}

                <section className="cp-notas">
                    <h3>Indicaciones</h3>
                    <ol>
                        <li>Este comprobante sirve para el seguimiento de su expediente. Consérvelo para futuras consultas.</li>
                        <li>La información corresponde a la fecha y hora de emisión.</li>
                        <li>Para recoger su documento, presente su DNI original.</li>
                        <li>Horario de atención: {HORARIO}</li>
                    </ol>
                </section>

                <div className="cp-cierre">
                    <div className="cp-firmas">
                        <div className="cp-firma">
                            <p>Firma del solicitante</p>
                            <span>DNI: ____________________</span>
                            <span>Fecha: ____ / ____ / ________</span>
                        </div>
                        <div className="cp-sello">Sello</div>
                    </div>
                    <footer>
                        <span>UGEL Santa © {new Date().getFullYear()}</span>
                        <span>Documento generado electrónicamente</span>
                    </footer>
                </div>
            </div>
        </div>
    );
}

// Imprime en un iframe oculto: los estilos de la aplicación no lo afectan.
export default function imprimirComprobante(props) {
    const marco = document.createElement('iframe');
    marco.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0';
    document.body.appendChild(marco);

    const doc = marco.contentDocument;
    doc.title = `Comprobante ${props.expediente.num_expediente || ''}`;
    render(<HojaComprobante {...props} />, doc.body);

    const imagenes = Array.from(doc.images).map(
        (img) => img.complete ? Promise.resolve() : new Promise((ok) => { img.onload = img.onerror = ok; })
    );

    Promise.all(imagenes).then(() => {
        const ventana = marco.contentWindow;
        ventana.onafterprint = () => { render(null, doc.body); marco.remove(); };
        ventana.focus();
        ventana.print();
    });
}

const estilos = `
    @page { size: A4 portrait; margin: 10mm; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .cp-root {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
    .cp-root * { box-sizing: border-box; margin: 0; padding: 0; }

    .cp-root .cp-hoja {
        width: 100%;
        min-height: 255mm;
        padding: 2mm 4mm;
        display: flex;
        flex-direction: column;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10.5pt;
        line-height: 1.4;
        color: #1f2937;
    }

    .cp-root .cp-cabecera {
        display: flex;
        align-items: center;
        gap: 5mm;
        padding-bottom: 4mm;
        border-bottom: 2.5pt solid #083f8f;
    }
    .cp-root .cp-logo { width: 22mm; max-height: 22mm; object-fit: contain; }
    .cp-root .cp-entidad { flex: 1; font-size: 8.5pt; color: #4b5563; }
    .cp-root .cp-entidad h1 {
        font-size: 12.5pt;
        color: #083f8f;
        text-transform: uppercase;
        line-height: 1.25;
        margin-bottom: 1.5mm;
    }
    .cp-root .cp-numero { min-width: 42mm; border: 1.5pt solid #083f8f; text-align: center; }
    .cp-root .cp-numero span {
        display: block;
        background: #083f8f;
        color: #fff;
        font-size: 8pt;
        text-transform: uppercase;
        padding: 1mm;
    }
    .cp-root .cp-numero strong { display: block; font-size: 13pt; padding: 2.5mm; }

    .cp-root .cp-titulo { text-align: center; margin: 7mm 0 5mm; }
    .cp-root .cp-titulo h2 {
        font-size: 14pt;
        text-transform: uppercase;
        letter-spacing: 0.8pt;
        color: #111827;
    }
    .cp-root .cp-titulo p { font-size: 9pt; color: #6b7280; margin-top: 1mm; }

    .cp-root .cp-resumen {
        display: flex;
        border: 1pt solid #9ca3af;
        background: #f3f6fb;
        margin-bottom: 6mm;
    }
    .cp-root .cp-resumen > div { flex: 1; text-align: center; padding: 3mm 2mm; }
    .cp-root .cp-resumen > div + div { border-left: 1pt solid #9ca3af; }
    .cp-root .cp-resumen span {
        display: block;
        font-size: 7.5pt;
        text-transform: uppercase;
        color: #6b7280;
        margin-bottom: 1mm;
    }
    .cp-root .cp-resumen strong { font-size: 11pt; word-break: break-word; }
    .cp-root .cp-codigo { font-family: 'Courier New', monospace; }

    .cp-root section { margin-bottom: 5mm; }
    .cp-root h3 {
        font-size: 9.5pt;
        text-transform: uppercase;
        color: #083f8f;
        border-bottom: 1pt solid #083f8f;
        padding-bottom: 1mm;
    }
    .cp-root table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .cp-root th, .cp-root td {
        text-align: left;
        vertical-align: top;
        padding: 2.2mm 2mm;
        border-bottom: 0.5pt solid #d1d5db;
        overflow-wrap: break-word;
    }
    .cp-root th { width: 45mm; font-size: 9pt; color: #4b5563; }

    .cp-root .cp-aviso {
        border: 1pt solid #374151;
        border-left-width: 4pt;
        padding: 3mm 4mm;
        margin-bottom: 5mm;
        overflow-wrap: break-word;
    }
    .cp-root .cp-aviso h4 { font-size: 10pt; text-transform: uppercase; margin-bottom: 1.5mm; }
    .cp-root .cp-aviso p + p { margin-top: 1.5mm; }

    .cp-root .cp-notas ol { padding: 2mm 0 0 5mm; font-size: 8.5pt; color: #374151; }
    .cp-root .cp-notas li { margin-bottom: 0.8mm; }

    .cp-root .cp-cierre { margin-top: auto; break-inside: avoid; }
    .cp-root .cp-firmas {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        padding: 16mm 6mm 6mm;
    }
    .cp-root .cp-firma { width: 70mm; border-top: 1pt solid #111827; text-align: center; padding-top: 1.5mm; }
    .cp-root .cp-firma p { font-size: 9pt; font-weight: bold; }
    .cp-root .cp-firma span { display: block; font-size: 8.5pt; margin-top: 2mm; text-align: left; }
    .cp-root .cp-sello {
        width: 55mm;
        height: 30mm;
        border: 1pt dashed #9ca3af;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 2mm;
        font-size: 8pt;
        color: #9ca3af;
    }
    .cp-root footer {
        display: flex;
        justify-content: space-between;
        border-top: 2.5pt solid #083f8f;
        padding-top: 2mm;
        font-size: 7.5pt;
        color: #6b7280;
    }
`;