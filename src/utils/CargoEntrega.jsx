/** @jsxImportSource preact */

const css = `
  .cargo-pagina { max-width: 210mm; margin: 0 auto; }
  .cargo { box-sizing: border-box; min-height: 265mm; display: flex; flex-direction: column; background: #fff; color: #172033;
    font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; line-height: 1.4; padding: 12mm; box-shadow: 0 8px 28px rgba(8,30,70,.16); }
  .cargo * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .cargo header { display: flex; align-items: center; gap: 14px; }
  .cargo header img { width: 72px; height: 72px; object-fit: contain; }
  .cargo .entidad { flex: 1; font-family: Georgia, 'Times New Roman', serif; font-size: 16px; font-weight: bold; color: #083f8f; }
  .cargo .entidad small { display: block; margin-top: 3px; font: 12px 'Segoe UI', Arial, sans-serif; color: #4b5563; }
  .cargo .numero { text-align: right; border-left: 3px solid #c8102e; padding-left: 12px; }
  .cargo .numero b { display: block; font-size: 22px; color: #083f8f; }
  .cargo .titulo { margin: 14px 0 4px; padding: 10px; background: #083f8f; color: #fff; text-align: center;
    border-bottom: 4px solid #c8102e; font: bold 17px Georgia, serif; letter-spacing: 1px; }
  .cargo h2 { margin: 16px 0 6px; font-size: 13px; color: #083f8f; border-bottom: 1.5px solid #083f8f; padding-bottom: 3px; }
  .cargo dl { display: grid; grid-template-columns: repeat(6, 1fr); margin: 0; border-top: 1px solid #c5cede; border-left: 1px solid #c5cede; }
  .cargo dl > div { grid-column: span 2; padding: 6px 9px; border-right: 1px solid #c5cede; border-bottom: 1px solid #c5cede; overflow-wrap: anywhere; }
  .cargo dl > .medio { grid-column: span 3; }
  .cargo dl > .todo { grid-column: span 6; }
  .cargo dt { font-size: 10px; color: #5b6579; }
  .cargo dd { margin: 2px 0 0; font-weight: 600; font-size: 13px; }
  .cargo .documento { background: #eef3fb; }
  .cargo .documento dd { font-size: 16px; color: #083f8f; }
  .cargo .declaracion { margin: 18px 0 0; padding: 10px 14px; border-left: 3px solid #083f8f; background: #f6f8fc; }
  .cargo .firmas { display: grid; grid-template-columns: 1fr 28mm 1fr; gap: 20px; align-items: end; margin-top: auto;
    padding-top: 28mm; text-align: center; break-inside: avoid; }
  .cargo .linea { border-top: 1px solid #172033; padding-top: 6px; min-height: 58px; }
  .cargo .huella { height: 33mm; border: 1px solid #5b6579; display: flex; align-items: flex-end; justify-content: center;
    padding-bottom: 5px; font-size: 10px; color: #5b6579; }
  .cargo footer { display: flex; justify-content: space-between; margin-top: 18px; padding-top: 8px;
    border-top: 3px double #083f8f; font-size: 10px; color: #5b6579; }
  .cargo-botones { display: flex; justify-content: center; gap: 12px; margin-top: 20px; flex-wrap: wrap; }
  .cargo-botones button { padding: 12px 26px; border: 2px solid #083f8f; border-radius: 6px; font-weight: bold; cursor: pointer; }
  @media print {
    .voucher-print { padding: 0 !important; max-width: none; }
    .cargo { box-shadow: none; padding: 4mm; }
    .cargo-botones { display: none !important; }
  }
`;

const Datos = ({ titulo, campos }) => (
  <section>
    <h2>{titulo}</h2>
    <dl>
      {campos.map(([etiqueta, valor, clase]) => (
        <div key={etiqueta} className={clase}>
          <dt>{etiqueta}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default function CargoEntrega({ data, onImprimir, onNueva }) {
  const sol = data.solicitante;
  const esTercero = data.tipoRecogida === 'tercero';
  const receptor = esTercero ? data.nombreAutorizado : sol.nombre_solicitante;
  const condicion = !esTercero ? 'Titular'
    : !sol.dni && sol.codigo_modular ? 'Representante de la I.E.' : 'Tercero autorizado';
  const numero = String(data.idEntrega).padStart(6, '0');

  return (
    <div className="voucher-print cargo-pagina">
      <style>{css}</style>

      <article className="cargo">
        <header>
          <img src="/logo.png" alt="Logo UGEL" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
          <div className="entidad">
            Unidad de Gestión Educativa Local Santa
            <small>Área de Actas y Certificados</small>
          </div>
          <div className="numero">Cargo N.º<b>{numero}</b></div>
        </header>

        <div className="titulo">CARGO DE ENTREGA DE DOCUMENTO</div>

        <Datos titulo="Expediente" campos={[
          ['Documento entregado', data.asunto.nombre_asunto, 'todo documento'],
          ['N.º de expediente', data.expediente, 'medio'],
          ['Código de seguimiento', data.codigo, 'medio'],
          ['Fecha de recepción', data.fechaRecepcion],
          ['Fecha y hora de entrega', `${data.fechaEntrega}, ${data.horaEntrega}`],
          ['Tiempo de atención', `${data.tiempoAtencion} días hábiles`],
        ]} />

        <Datos titulo="Solicitante" campos={[
          ['Nombre o razón social', sol.nombre_solicitante],
          [sol.dni ? 'DNI' : 'Código modular', sol.dni || sol.codigo_modular],
          ['Tipo de persona', sol.nombre_tipo || 'No especificado'],
        ]} />

        <Datos titulo="Persona que recibe" campos={[
          ['Nombres y apellidos', receptor],
          ['DNI', data.dniRecibe],
          ['Condición', condicion],
        ]} />

        {data.observaciones && (
          <Datos titulo="Observaciones" campos={[['Detalle', data.observaciones, 'todo']]} />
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
          <span>UGEL Santa, Área de Actas y Certificados</span>
          <span>Expediente {data.expediente}, cargo {numero}</span>
        </footer>
      </article>

      <div className="cargo-botones">
        <button type="button" onClick={onImprimir} style={{ background: '#083f8f', color: '#fff' }}>
          Imprimir cargo
        </button>
        <button type="button" onClick={onNueva} style={{ background: '#fff', color: '#083f8f' }}>
          Nueva entrega
        </button>
      </div>
    </div>
  );
}