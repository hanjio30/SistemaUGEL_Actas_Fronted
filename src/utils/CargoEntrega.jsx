/** @jsxImportSource preact */

const css = `
  .cargo { font-family: Arial, Helvetica, sans-serif; color: #111; background: #fff; font-size: 11px; line-height: 1.45; }
  .cargo header { display: grid; grid-template-columns: 70px 1fr 150px; gap: 14px; align-items: center;
    padding-bottom: 10px; border-bottom: 2px solid #083f8f; }
  .cargo header img { width: 70px; height: 70px; object-fit: contain; }
  .cargo .entidad { grid-column: 2; font-size: 13px; font-weight: bold; color: #083f8f; text-transform: uppercase; }
  .cargo .numero { grid-column: 3; border: 1px solid #083f8f; text-align: center; padding: 8px; }
  .cargo .numero b { display: block; font-size: 16px; }
  .cargo h1 { font-size: 15px; text-align: center; margin: 18px 0; letter-spacing: 1px; }
  .cargo h2 { font-size: 11px; margin: 14px 0 0; padding: 5px 8px; background: #083f8f; color: #fff;
    text-transform: uppercase; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .cargo table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .cargo th, .cargo td { border: 1px solid #9ca3af; padding: 6px 8px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  .cargo th { width: 32%; font-weight: bold; background: #f3f4f6; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .cargo .declaracion { margin: 18px 0 0; text-align: justify; }
  .cargo .firmas { display: grid; grid-template-columns: 1fr 80px 1fr; gap: 24px; align-items: end;
    margin-top: 70px; text-align: center; break-inside: avoid; }
  .cargo .linea { border-top: 1px solid #111; padding-top: 5px; }
  .cargo .huella { height: 100px; border: 1px solid #6b7280; display: flex; align-items: flex-end;
    justify-content: center; font-size: 9px; padding-bottom: 4px; }
  .cargo footer { margin-top: 24px; padding-top: 6px; border-top: 1px solid #9ca3af; font-size: 9px; color: #4b5563; text-align: center; }
  @media print { .voucher-print { padding: 0 !important; box-shadow: none !important; } }
`;

const Seccion = ({ titulo, filas }) => (
  <section>
    <h2>{titulo}</h2>
    <table>
      <tbody>
        {filas.map(([etiqueta, valor]) => (
          <tr key={etiqueta}>
            <th scope="row">{etiqueta}</th>
            <td>{valor}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
);

export default function CargoEntrega({ data }) {
  const sol = data.solicitante;
  const esTercero = data.tipoRecogida === 'tercero';
  const esInstitucion = !sol.dni && !!sol.codigo_modular;
  const receptor = esTercero ? data.nombreAutorizado : sol.nombre_solicitante;
  const condicion = !esTercero ? 'Titular' : esInstitucion ? 'Representante de la I.E.' : 'Tercero autorizado';

  return (
    <div className="cargo">
      <style>{css}</style>

      <header>
        <img src="/logo.png" alt="Logo UGEL" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
        <div className="entidad">
          Unidad de Gestión Educativa Local Santa
          <div style={{ fontWeight: 'normal', textTransform: 'none', color: '#374151', fontSize: '11px' }}>
            Área de Actas y Certificados
          </div>
        </div>
        <div className="numero">
          Cargo N.º
          <b>{String(data.idEntrega).padStart(6, '0')}</b>
        </div>
      </header>

      <h1>CARGO DE ENTREGA DE DOCUMENTO</h1>

      <Seccion titulo="Datos del expediente" filas={[
        ['N.º de expediente', data.expediente],
        ['Código de seguimiento', data.codigo],
        ['Documento entregado', data.asunto.nombre_asunto],
        ['Fecha de recepción', data.fechaRecepcion],
        ['Fecha y hora de entrega', `${data.fechaEntrega}, ${data.horaEntrega}`],
        ['Tiempo de atención', `${data.tiempoAtencion} días hábiles`],
      ]} />

      <Seccion titulo="Datos del solicitante" filas={[
        ['Nombre', sol.nombre_solicitante],
        [sol.dni ? 'DNI' : 'Código modular', sol.dni || sol.codigo_modular],
        ['Tipo', sol.nombre_tipo || 'No especificado'],
      ]} />

      <Seccion titulo="Persona que recibe" filas={[
        ['Nombre', receptor],
        ['DNI', data.dniRecibe],
        ['Condición', condicion],
      ]} />

      {data.observaciones && (
        <Seccion titulo="Observaciones" filas={[['Detalle', data.observaciones]]} />
      )}

      <p className="declaracion">
        Declaro haber recibido el documento descrito en el presente cargo, en señal de lo cual
        firmo y consigno mi huella digital.
      </p>

      <div className="firmas">
        <div className="linea">
          <b>Recibí conforme</b>
          <div>{receptor}</div>
          <div>DNI: {data.dniRecibe}</div>
        </div>
        <div className="huella">Huella digital</div>
        <div className="linea">
          <b>Entregado por</b>
          <div>{data.entregadoPor}</div>
          <div>Firma y sello</div>
        </div>
      </div>

      <footer>
        Este cargo deja constancia de la entrega del documento. Registro N.º {data.idEntrega}.
      </footer>
    </div>
  );
}