# Estructura de archivos del proyecto

```
├── .env
├── .gitignore
├── README.md
├── biome.json
├── components.json
├── estructura_proyecto.md
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── src/
│   ├── actions/
│   │   ├── auth.ts
│   │   ├── expedientes.ts
│   │   └── solicitudes.ts
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   └── login/
│   │   │       ├── components/
│   │   │       └── page.tsx
│   │   ├── bethadash/
│   │   │   ├── expedientes/
│   │   │   │   ├── _components/
│   │   │   │   │   ├── ExpedienteCard.tsx
│   │   │   │   │   ├── ExpedienteCardUI.tsx
│   │   │   │   │   ├── ExpedienteForm.tsx
│   │   │   │   │   ├── ExpedienteModal.tsx
│   │   │   │   │   ├── ExpedienteModalImprovided.tsx
│   │   │   │   │   ├── ExpedienteViewModal.tsx
│   │   │   │   │   ├── ExpedientesList.tsx
│   │   │   │   │   ├── ExpedientesListUI.tsx
│   │   │   │   │   ├── FileUploadSection.tsx
│   │   │   │   │   └── ShellExpedientes.tsx
│   │   │   │   ├── _hooks/
│   │   │   │   │   └── useExpedientes.ts
│   │   │   │   └── page.tsx
│   │   │   └── solicitudes/
│   │   │       ├── _components/
│   │   │       └── page.tsx
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   └── DashboardShell.tsx
│   │   │   ├── expedientes/
│   │   │   │   ├── components/
│   │   │   │   │   ├── ExpedientList.tsx
│   │   │   │   │   ├── ExpedienteCard.tsx
│   │   │   │   │   ├── ExpedienteModal.tsx
│   │   │   │   │   ├── ExpedienteViewModal.tsx
│   │   │   │   │   └── ShellExpedientes.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   └── solicitudes/
│   │   │       ├── components/
│   │   │       │   ├── ShellSolicitudes.tsx
│   │   │       │   ├── SolicitudCard.tsx
│   │   │       │   ├── SolicitudList.tsx
│   │   │       │   └── SolicitudModal.tsx
│   │   │       └── page.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── auth/
│   │   │   └── loginform.tsx
│   │   ├── dashboard/
│   │   │   ├── expediente/
│   │   │   │   └── modal.tsx
│   │   │   ├── header.tsx
│   │   │   └── sidebar.tsx
│   │   ├── general/
│   │   │   ├── contentPage/
│   │   │   │   └── ContentPage.tsx
│   │   │   └── genericForm/
│   │   │       ├── GenericForm.tsx
│   │   │       └── InputCheckout.tsx
│   │   └── ui/
│   │       ├── alert.tsx
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── form.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       ├── separator.tsx
│   │       ├── sonner.tsx
│   │       ├── table.tsx
│   │       ├── tabs.tsx
│   │       └── textarea.tsx
│   ├── hooks/
│   │   ├── useApiCreate.tsx
│   │   ├── useApiDelete.tsx
│   │   ├── useApiQuery.tsx
│   │   └── useApiUpdate.tsx
│   ├── lib/
│   │   ├── actions/
│   │   ├── api/
│   │   │   └── config.ts
│   │   ├── api-helper/
│   │   │   ├── helper.ts
│   │   │   └── payloadBuilder.ts
│   │   ├── auth/
│   │   │   ├── fetchAuth.ts
│   │   │   └── utils.ts
│   │   ├── data/
│   │   │   ├── areas/
│   │   │   │   └── index.ts
│   │   │   ├── documento/
│   │   │   │   └── index.ts
│   │   │   ├── solicitud/
│   │   │   │   └── estados.ts
│   │   │   └── ubigeo/
│   │   │       └── index.ts
│   │   ├── expediente/
│   │   │   └── validaciones.ts
│   │   ├── react-query/
│   │   │   └── config.ts
│   │   ├── solicitudes/
│   │   │   └── validaciones.ts
│   │   └── utils.ts
│   ├── middleware.ts
│   ├── providers/
│   │   └── ReactQueryProvider.tsx
│   ├── schemas/
│   │   ├── auth/
│   │   │   └── index.ts
│   │   ├── expedientes/
│   │   │   └── index.ts
│   │   └── solicitud/
│   │       └── index.ts
│   ├── services/
│   │   ├── expedientes.ts
│   │   ├── solicitudes.ts
│   │   └── usuariosArea.ts
│   ├── store/
│   │   ├── authStorage.ts
│   │   └── slices/
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   └── validations/
│       ├── auth/
│       ├── expedientes/
│       │   └── index.ts
│       ├── expedientesArchivosAnexo/
│       │   └── index.ts
│       └── solicitudes/
│           └── index.ts
└── tsconfig.json

```