# JSON Tree PCF Control

A Power Apps Component Framework (PCF) control that renders a JSON string as an interactive tree view.

## What This Control Does

- Parses a bound JSON string from Dataverse/Power Apps.
- Displays nested objects and arrays as an expandable tree.
- Supports Expand all and Collapse all actions.
- Shows parse errors when JSON is invalid.
- Uses React and Fluent UI platform libraries (not bundled into the control).

## Project Details

- Control namespace: `simoncook`
- Control constructor: `JSONTreeComponent`
- Bound property: `jsonValue` (`of-type="Multiple"`, required)
- React platform library version: `16.14.0`
- Fluent platform library version: `9.46.2`

## Prerequisites

- Node.js (LTS recommended)
- npm
- Power Platform CLI (`pac`) for push/deploy
- MSBuild (for solution packaging)

## Install

```bash
npm install
```

## Development

Build once:

```bash
npm run build
```

Run the PCF test harness:

```bash
npm start
```

Watch mode during development:

```bash
npm run start:watch
```

Refresh generated type definitions:

```bash
npm run refreshTypes
```

## Linting

```bash
npm run lint
npm run lint:fix
```

## Clean/Rebuild

```bash
npm run clean
npm run rebuild
```

## Deploy To Environment

Push directly to the connected Power Apps environment:

```bash
pac pcf push --publisher-prefix smc
```

Important: use publisher prefix `smc` for this control registration.

## Build Solution Package (Optional)

```bash
msbuild /t:restore
msbuild /t:rebuild /p:Configuration=Release
```

Build output for the control is written to:

- `out/controls`

## Git Quick Start

This project is ready to use as a Git repository.

Create your first commit:

```bash
git add .
git commit -m "Initial commit: JSON Tree PCF control"
```

Connect a remote and push:

```bash
git remote add origin <your-repo-url>
git push -u origin main
```

If your default branch is not `main`, replace it with your branch name.

## Troubleshooting

- Build issues: run `npm install`, then retry build.
- TypeScript type issues: run `npm run refreshTypes`.
- Platform library errors: keep Fluent at `9.46.2` and React at `16.14.0` in both manifest and package dependencies.
