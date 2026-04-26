# Flow Investigation

![Flow Investigation](public/screenshot.png)

Quadro de investigação interativo para organizar pistas, evidências e conexões entre grupos de informações.

## Funcionalidades

- **Grupos** — crie categorias para organizar suas pistas, arraste e reposicione livremente no canvas
- **Pistas** — adicione pistas de texto, imagem, vídeo ou áudio dentro de cada grupo
- **Conexões** — conecte grupos entre si arrastando de uma porta para outra
- **Drag & Drop** — reordene pistas dentro do grupo ou mova entre grupos
- **Undo / Redo** — desfaça e refaça qualquer ação com `Ctrl+Z` / `Ctrl+Y`
- **Exportar** — exporte todo o estado do quadro como JSON

## Tecnologias

| Lib | Uso |
|-----|-----|
| [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org) | Base da aplicação |
| [React Flow](https://reactflow.dev) | Canvas com nós, arestas e conexões |
| [DnD Kit](https://dndkit.com) | Drag & drop de pistas entre grupos |
| [Zustand](https://zustand.docs.pmnd.rs) | Gerenciamento de estado global |
| [HeroUI](https://heroui.com) | Componentes de interface |
| [Vite](https://vitejs.dev) | Bundler e dev server |

## Como rodar

```bash
bun install
bun run dev
```

## Estrutura

```
src/
├── components/
│   ├── canvas/       # FlowCanvas (React Flow)
│   ├── clue/         # ClueCard, ClueEditorModal, ClueMediaPreview
│   ├── group/        # GroupNode, GroupHeader
│   └── toolbar/      # Toolbar
├── store/            # investigationStore (Zustand + undo/redo)
└── types/            # Tipos de domínio (Group, Clue, Connection)
```
