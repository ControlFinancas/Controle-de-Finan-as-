export default function QuickEntry() {
  return (
    <>
    <div className="quick" id="quickPanel" hidden>
      <h2>Diga sua conta ou gasto</h2>
      <p>Escreva do seu jeito, como se estivesse falando: a página entende o valor, o tipo e o vencimento e lança sozinha.</p>
      <form className="quick-form" id="quickForm">
        <input id="quickInput" maxLength={140} placeholder="Ex.: boleto de 189,90 da internet vence dia 15" aria-label="Descreva a conta ou gasto" />
        <button className="btn" type="submit">Lançar</button>
      </form>
      <div className="quick-examples">
        <button type="button" data-quick-example="boleto de 189,90 da internet vence dia 15">boleto de 189,90 da internet vence dia 15</button>
        <button type="button" data-quick-example="devo 300 pro João">devo 300 pro João</button>
        <button type="button" data-quick-example="gastei 45 no mercado">gastei 45 no mercado</button>
        <button type="button" data-quick-example="recebi 200 de bico">recebi 200 de bico</button>
      </div>
      <p className="quick-feedback" id="quickFeedback" role="status" hidden />
    </div>
    </>
  );
}
