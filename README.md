# POMPA - Controle de Gastos Moto

Aplicativo mobile em React Native e Expo para acompanhamento de abastecimentos, desgaste de peças, revisões e custos por quilômetro rodado de motocicleta. Os valores e intervalos padrão vêm configurados para a Bajaj Dominar NS 200, podendo ser ajustados nas configurações. Os dados ficam salvos localmente no aparelho usando SQLite, com opção de exportar e importar backup em JSON.

## APK

O build de release gerado localmente está disponível em `apk/app-release.apk` (assinado com `debug.keystore` para instalação direta no Android).

Para instalar em um aparelho conectado via USB com depuração ativa:

```bash
adb install apk/app-release.apk
```

## Telas do aplicativo

Abas principais (`app/(tabs)/`):

- `index.js` - Dashboard com custo total por km (TCO), gasto mensal e anual estimados, autonomia do tanque, calculadora de rotas semanais, simulador de viagem, comparativo de estilo de pilotagem, gráficos de projeção e resumo de desgaste.
- `lancamentos.js` - Planilha de abastecimentos e manutenções. Calcula consumo (`km/L`), preço por litro (`R$/L`) e custo por km (`R$/km`) durante o preenchimento e permite filtrar ou excluir registros.
- `oleo-desgaste.js` - Controle de sobra de óleo na garagem, saúde das peças (óleo, filtro, pneus, pastilhas e relação), registro retroativo de trocas por quilometragem e tabela de revisões.
- `imprevistos.js` - Planejamento de pinças de freio, fluido DOT 4, itens periódicos (velas, cabo de embreagem, IPVA/licenciamento) e reserva financeira por km rodado.
- `precos.js` - Catálogo local de peças de referência com cache em SQLite e links de busca.

Rotas diretas (`app/`):

- `odometro.js` - Atualização manual do odômetro e seleção do modo de rastreamento auxiliar (desativado, acelerômetro ou GPS).
- `configuracoes.js` - Edição dos dados da moto, preços base, intervalos de troca, notificações locais e backup/restauração em JSON.

## Estrutura do repositório

- `app/` - Rotas e telas usando Expo Router.
- `components/` - Componentes das telas e elementos base em `components/ui/`.
- `models/` - Modelos de domínio (`DashboardSummary.js` e `FuelEntry.js`).
- `services/` - Acesso ao SQLite (`database.js`), notificações, sensores, GPS e consulta de preços.
- `hooks/` - Hooks `useConfig.js` e `useLogs.js`.
- `utils/` - Cálculos de consumo, desgaste e formatação (`calculations.js`).
- `constants/` e `data/` - Tema visual, tipos de lançamento e configuração padrão.
- `algoritimo/` - Módulo em Go com otimização combinatória (problema da mochila 0/1) sobre `pecas.csv` para priorizar trocas dentro de um orçamento limitado.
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

Iniciar o servidor de desenvolvimento:

```bash
npx expo start
```

Gerar o projeto Android e compilar o APK localmente sem EAS (requer JDK 17 e Android SDK configurados):

```bash
npx expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease
```

O APK gerado fica em `android/app/build/outputs/apk/release/app-release.apk`.
