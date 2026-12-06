/**
 * Classe de modelo de domínio para Lançamento / Abastecimento (US01 / UC01 — Caso de Uso Dependente).
 *
 * Estrutura de Dados: Classe `FuelEntry` com encapsulamento dos atributos numéricos do
 * formulário (`odometerKm`, `totalCost`, `litersFuel`, `kmSinceLastRefill`) e método de
 * serialização `toLogRecord()`.
 * - Motivo da escolha: Agrupa validação, cálculo de consumo/custo e conversão para o
 *   formato da tabela `expense_logs` em uma única classe reutilizável, evitando
 *   duplicação de regras de negócio na interface (`MaintenanceSpreadsheet.js`).
 * - Papel da estrutura: Atua como entidade Model de US01, garantindo que apenas registros
 *   válidos e com indicadores consistentes (`km/L`, `R$/km`) cheguem à persistência SQLite.
 */
export class FuelEntry {
  /**
   * Constrói e valida um registro financeiro/abastecimento.
   *
   * Tratamento de Exceções:
   * - Como a exceção é ativada: Disparada quando `odometerKm` ou `totalCost` estão
   *   ausentes, não são numéricos (`NaN`) ou são menores/iguais a zero; também é ativada
   *   se `litersFuel` informado em abastecimento for `<= 0` ou se `kmSinceLastRefill < 0`.
   * - Como é tratada: Lança `RangeError` com mensagem descritiva orientada ao usuário.
   *   O componente `MaintenanceSpreadsheet` captura a exceção em `try/catch`, exibe
   *   `Alert.alert` imediato e mantém o modal aberto para correção sem gravar no SQLite.
   *
   * @param {object} form - Dados brutos capturados no formulário da interface.
   */
  constructor(form) {
    if (!form || typeof form !== 'object') {
      throw new TypeError('Dados de formulário inválidos.');
    }

    const odoNum = parseFloat(form.odometerKm);
    const totalNum = parseFloat(form.totalCost);

    if (
      !form.odometerKm ||
      !form.totalCost ||
      Number.isNaN(odoNum) ||
      Number.isNaN(totalNum) ||
      odoNum <= 0 ||
      totalNum <= 0
    ) {
      throw new RangeError('Informe valores numéricos maiores que zero para odômetro e custo total.');
    }

    const liters = form.litersFuel ? parseFloat(form.litersFuel) : null;
    if (form.type === 'gas' && form.litersFuel && (Number.isNaN(liters) || liters <= 0)) {
      throw new RangeError('A quantidade de litros abastecidos deve ser maior que zero.');
    }

    const trip = form.kmSinceLastRefill ? parseFloat(form.kmSinceLastRefill) : null;
    if (trip !== null && (Number.isNaN(trip) || trip < 0)) {
      throw new RangeError('O trip parcial não pode ser negativo.');
    }

    this.date = form.date || new Date().toISOString().split('T')[0];
    this.odometerKm = odoNum;
    this.type = form.type || 'gas';
    this.totalCost = totalNum;
    this.litersFuel = liters;
    this.litersOilBought = form.litersOilBought ? parseFloat(form.litersOilBought) : null;
    this.litersOilUsed = form.litersOilUsed ? parseFloat(form.litersOilUsed) : null;
    this.kmSinceLastRefill = trip;
    this.rawDescription = form.description || '';
  }

  /**
   * Calcula a média de consumo (km/L) conforme RN1 de UC01.
   */
  getKmPerLiter() {
    if (this.litersFuel && this.kmSinceLastRefill && this.kmSinceLastRefill > 0) {
      return this.kmSinceLastRefill / this.litersFuel;
    }
    return null;
  }

  /**
   * Calcula o preço pago por litro (R$/L).
   */
  getPricePerLiter() {
    if (this.litersFuel && this.litersFuel > 0) {
      return this.totalCost / this.litersFuel;
    }
    return null;
  }

  /**
   * Calcula o custo por quilômetro rodado (R$/km) conforme RN2 de UC01.
   */
  getCostPerKm() {
    if (this.kmSinceLastRefill && this.kmSinceLastRefill > 0) {
      return this.totalCost / this.kmSinceLastRefill;
    }
    return null;
  }

  /**
   * Gera a descrição padrão quando o usuário não informa texto customizado.
   */
  buildDescription() {
    if (this.rawDescription) return this.rawDescription;
    if (this.type === 'gas') {
      const kml = this.getKmPerLiter();
      return `Abastecimento: ${this.litersFuel ? this.litersFuel + 'L' : ''} • ${this.kmSinceLastRefill ? this.kmSinceLastRefill + 'km' : ''} ${kml ? '(' + kml.toFixed(1) + ' km/L)' : ''}`.trim();
    }
    return 'Lançamento';
  }

  /**
   * Converte a instância para o objeto compatível com a tabela `expense_logs`.
   */
  toLogRecord() {
    return {
      date: this.date,
      odometerKm: this.odometerKm,
      type: this.type,
      description: this.buildDescription(),
      totalCost: this.totalCost,
      litersFuel: this.litersFuel,
      litersOilBought: this.litersOilBought,
      litersOilUsed: this.litersOilUsed,
      kmSinceLastRefill: this.kmSinceLastRefill,
      calculatedKmPerLiter: this.getKmPerLiter(),
    };
  }
}
