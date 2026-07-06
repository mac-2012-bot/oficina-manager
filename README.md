# 🔧 Oficina Manager

Sistema de gestão para oficinas mecânicas — **100% client-side, sem backend, sem chaves de API**.

Stack: **Vite + React 18**, zero dependências externas de runtime além do React.
Build de produção: ~76 KB gzip.

## ✨ Funcionalidades

- **Dashboard** — KPIs (faturação, ordens, agenda, stock crítico), pipeline de trabalho, próximas marcações, atividade recente
- **Ordens de reparação** — 6 estados (orçamento → diagnóstico → aguarda peças → em curso → concluído), com sync automático de stock
- **Clientes & viaturas** — histórico por cliente, múltiplas viaturas por dono
- **Serviços** — catálogo com durações e preços
- **Inventário** — stock mínimo, alertas críticos, fornecedores
- **Agenda** — marcações com confirmação
- **Faturação** — emissão com IVA, marcação de pago
- **Relatórios** — gráficos de faturação e serviços
- **Pesquisa global** — encontra clientes, viaturas, ordens em todo o lado
- **Backup JSON** — exporta/importa tudo, mesmo entre dispositivos
- **Modo escuro** + **autenticação local** com PIN

## 🚀 Como correr

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:5173
npm run build    # build de produção → dist/
npm run preview  # serve o build em http://localhost:4173
```

## 💾 Backup & sincronização

Tudo é guardado em `localStorage` no browser. Para mover dados entre dispositivos:

1. **Definições → Os teus dados → Exportar JSON** (descarrega `oficina-backup-AAAAMMDD-HHMM.json` e copia também para o clipboard)
2. No outro dispositivo, abre a app e clica em **Importar ficheiro** ou **Colar JSON**

## 📦 Stack

- React 18 + Vite 5
- CSS puro (sem framework)
- localStorage para persistência
- SVG inline para ícones e ilustrações

## 📄 Licença

MIT — faz o que quiseres.
