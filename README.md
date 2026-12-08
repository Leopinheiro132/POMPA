# POMPA - Controle de Gastos Moto

Aplicativo mobile em React Native e Expo para acompanhamento de abastecimentos, desgaste de peças, revisões e custos por quilômetro rodado de motocicleta. Os valores e intervalos padrão vêm configurados para a Bajaj Dominar NS 200, podendo ser ajustados nas configurações. Os dados ficam salvos localmente no aparelho usando SQLite, com opção de exportar e importar backup em JSON.

## APK

O build de release gerado localmente está disponível em `apk/app-release.apk` (assinado com `debug.keystore` para instalação direta no Android).

Para instalar em um aparelho conectado via USB com depuração ativa:

```bash
adb install apk/app-release.apk
```

## Capturas de tela (versão Web)

| Painel (US03) | Lançamentos (US01) | Óleo e peças (US02 / US04) | Otimizador Mochila 0/1 (US09) |
| :---: | :---: | :---: | :---: |
| ![Painel](assets/screenshots/01-painel.png) | ![Lançamentos](assets/screenshots/02-lancamentos.png) | ![Óleo e desgaste](assets/screenshots/03-oleo-desgaste.png) | ![Otimizador de Trocas](assets/screenshots/04-otimizador-us09.png) |

| Reserva e eventuais (US07) | Cotações de peças (US07) | Odômetro (US05) |
| :---: | :---: | :---: |
| ![Reserva e eventuais](assets/screenshots/05-imprevistos.png) | ![Mercado](assets/screenshots/06-precos.png) | ![Odômetro](assets/screenshots/07-odometro.png) |

## Telas do aplicativo

Abas principais (`app/(tabs)/`):

- `index.js` - Dashboard com custo total por km (TCO), gasto mensal e anual estimados, autonomia do tanque, calculadora de rotas semanais, simulador de viagem, comparativo de estilo de pilotagem, gráficos de projeção e resumo de desgaste.
- `lancamentos.js` - Planilha de abastecimentos e manutenções. Calcula consumo (`km/L`), preço por litro (`R$/L`) e custo por km (`R$/km`) durante o preenchimento e permite filtrar ou excluir registros.
- `oleo-desgaste.js` - Acesso ao otimizador de trocas (US09), controle de sobra de óleo na garagem, saúde das peças (óleo, filtro, pneus, pastilhas e relação), registro retroativo de trocas por quilometragem e tabela de revisões.
- `imprevistos.js` - Planejamento de pinças de freio, fluido DOT 4, itens periódicos (velas, cabo de embreagem, IPVA/licenciamento) e reserva financeira por km rodado.
- `precos.js` - Catálogo local de peças de referência com cache em SQLite e links de busca.

Rotas diretas (`app/`):

- `otimizador.js` - Otimizador de troca de peças por orçamento limitado (`US09`) usando Programação Dinâmica (Problema da Mochila 0/1) sobre o catálogo de 38 componentes, sincronizado com o odômetro e o histórico da moto, permitindo registrar trocas diretamente em `expense_logs`.
- `odometro.js` - Atualização manual do odômetro e seleção do modo de rastreamento auxiliar (desativado, acelerômetro ou GPS).
- `configuracoes.js` - Edição dos dados da moto, preços base, intervalos de troca, notificações locais e backup/restauração em JSON.

## Estrutura do repositório

- `app/` - Rotas e telas usando Expo Router.
- `components/` - Componentes das telas e elementos base em `components/ui/`.
- `models/` - Modelos de domínio (`DashboardSummary.js` e `FuelEntry.js`).
- `services/` - Acesso ao SQLite (`database.js`), notificações, sensores, GPS e consulta de preços.
- `hooks/` - Hooks `useConfig.js` e `useLogs.js`.
- `utils/` - Cálculos de consumo, desgaste, formatação (`calculations.js`) e otimizador combinatório Mochila 0/1 (`knapsackOptimizer.js`).
- `constants/` e `data/` - Tema visual, tipos de lançamento, configuração padrão (`defaultConfig.js`) e catálogo técnico de 38 peças (`pecasCatalog.js`).
- `algoritimo/` - Módulo standalone em Go com a mesma formulação Mochila 0/1 sobre `pecas.csv` e validação oráculo por força bruta em 500 cenários.
- `assets/screenshots/` - Capturas de tela da versão web utilizadas nesta documentação.
- `android/` - Projeto nativo Android gerado via `expo prebuild`.
- `apk/` - APK de release pronto para instalação.

## Stack

- React Native 0.81 / React 19
- Expo SDK 54 / Expo Router 6
- `expo-sqlite` para persistência local
- `@wuba/react-native-echarts` e `react-native-svg` para gráficos
- `expo-location`, `expo-sensors` e `expo-notifications`
- Go (`algoritimo/`)

## Como rodar e compilar

Instalar as dependências (necessário `--legacy-peer-deps` por conta da peer dependency do `lucide-react-native` com React 19):

```bash
npm install --legacy-peer-deps
```

Iniciar o servidor de desenvolvimento (mobile ou web):

```bash
npx expo start
npx expo start --web
```

Gerar o projeto Android e compilar o APK localmente sem EAS (requer JDK 17 e Android SDK configurados):

```bash
npx expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease
```

O APK gerado fica em `android/app/build/outputs/apk/release/app-release.apk`.
