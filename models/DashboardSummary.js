/**
 * Classe de modelo de domínio do Dashboard de Custos (US03 / UC03 — Caso de Uso Independente).
 *
 * Estrutura de Dados: Classe orientada a objetos `DashboardSummary` encapsulando
 * `config` (parâmetros e mapa hash `lastChangedKmMap`) e `breakdown` (DTO numérico).
 * - Motivo da escolha: Centraliza em um modelo tipado de domínio as regras de consulta do
 *   painel (autonomia do tanque, projeção mensal e categoria de maior peso no TCO),
 *   desacoplando a lógica de negócio da camada visual React (`app/(tabs)/index.js`).
 * - Papel da estrutura: Representa a entidade Model de US03 na arquitetura MVC/Camadas
 *   do aplicativo, garantindo acesso consistente aos indicadores do Dashboard.
 */
export class DashboardSummary {
  /**
   * Inicializa o resumo executivo do Dashboard a partir da configuração e do breakdown.
   *
   * Tratamento de Exceções:
   * - Como a exceção é ativada: Ocorre caso `config` ou `breakdown` sejam nulos,
   *   indefinidos ou não correspondam a objetos válidos no momento da instanciação.
   * - Como é tratada: Lança `TypeError` explícito para impedir que o painel exiba dados
   *   parciais/corrompidos; a tela `DashboardScreen` captura a falha em `try/catch` e
   *   exibe estado seguro de carregamento sem encerrar o aplicativo.
   *
   * @param {object} config - Configuração persistida do veículo (tabela `config`).
   * @param {object} breakdown - Métricas calculadas por `calculateBreakdown(config)`.
   */
  constructor(config, breakdown) {
    if (!config || typeof config !== 'object' || !breakdown || typeof breakdown !== 'object') {
      throw new TypeError('Dados de configuração ou breakdown inválidos para DashboardSummary.');
    }

    this.motoName = config.motoName || 'Motocicleta';
    this.currentOdometer = Number(config.currentOdometer) || 0;
    this.tankCapacityLiters = Number(config.tankCapacityLiters) > 0 ? Number(config.tankCapacityLiters) : 12;
    this.fuelEfficiency = Number(config.fuelEfficiency) > 0 ? Number(config.fuelEfficiency) : 30;
    this.lastChangedKmMap = config.lastChangedKmMap || {};
    this.breakdown = breakdown;
  }

  /**
   * Retorna a autonomia estimada (em km) de um tanque cheio.
   */
  getTankAutonomyKm() {
    return this.tankCapacityLiters * this.fuelEfficiency;
  }

  /**
   * Retorna o custo mensal projetado do TCO.
   */
  getMonthlyProjection() {
    return this.breakdown.totalMonthlyCost || 0;
  }

  /**
   * Retorna o custo real total por quilômetro rodado (R$/km).
   */
  getTotalCostPerKm() {
    return this.breakdown.totalCostPerKm || 0;
  }
}
