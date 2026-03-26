# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository contains sample code for Power Apps across multiple technology stacks:
- **component-framework/**: Power Apps Component Framework (PCF) controls (~29 TypeScript/React controls)
- **dataverse/**: Dataverse SDK samples (C#, .NET Core, Web API, Plugins)
- **ai-builder/**: AI Builder sample data and model packages
- **model-driven-apps/**: Model-driven app samples
- **portals/**: Power Apps Portals samples (OAuth, Web API)
- **powershell/** & **build-tools/**: Deployment automation

## Building and Testing

### Power Apps Component Framework (PCF)

Each PCF control is a self-contained project with TypeScript/React frontend and MSBuild packaging.

**Basic Commands:**
```bash
cd component-framework/[ControlName]

# Install dependencies
npm install

# Build (development)
npm run build

# Build and watch for changes
npm start:watch

# Lint
npm run lint
npm run lint:fix

# Clean
npm run clean
```

**Deploying to Environment:**
```bash
# Push control directly to the connected Power Apps environment
pac pcf push --publisher-prefix smc
```

> Publisher prefix for this project is `smc`. Using any other prefix will fail with a publisher conflict since `simoncook.JSONTreeComponent` is already registered under `smc` in the target org.

**Creating a Solution Package:**
```bash
# Restore MSBuild dependencies
msbuild /t:restore

# Create solution folder
mkdir SolutionFolder
cd SolutionFolder

# Initialize solution
pac solution init --publisher-name sample --publisher-prefix sample

# Add PCF reference
pac solution add-reference --path ../

# Build release package (creates .zip)
msbuild /t:rebuild /p:Configuration=Release
```

**Key Files:**
- `ControlManifest.Input.xml` - Control metadata and property definitions
- `package.json` - npm scripts and dependencies (uses `pcf-scripts`)
- `.pcfproj` - MSBuild project that orchestrates build
- `pcfconfig.json` - Output directory configuration
- `index.ts` - Main control implementation (init, updateView, destroy lifecycle)

**Build Output:**
- Webpack bundles to `out/controls/{ControlName}/`
- Solution packages in `bin/Debug/` and `bin/Release/`

### Dataverse C# Samples (.NET Framework 4.7.2)

Located in `dataverse/orgsvc/CSharp/` - legacy samples using traditional .NET Framework.

**Build:**
```bash
cd dataverse/orgsvc/CSharp/[SampleName]

# Restore NuGet packages (if needed)
nuget restore packages.config

# Build
msbuild

# Clean and rebuild
msbuild /t:clean,rebuild
```

**Configuration:**
- Uses `App.config` for connection strings
- Dependencies in `packages.config` (NuGet classic)
- References `Microsoft.CrmSdk.CoreAssemblies` ~9.0.2
- Uses ADAL for authentication

### Dataverse C#-NETCore Samples (.NET 6.0+)

Located in `dataverse/orgsvc/CSharp-NETCore/` - modern .NET samples with better patterns.

**Build and Run:**
```bash
cd dataverse/orgsvc/CSharp-NETCore/[Category]/[SampleName]

# Build (implicit restore)
dotnet build

# Run
dotnet run

# Run specific project
dotnet run --project ./Program.csproj
```

**Configuration:**
- Uses shared `appsettings.json` at category level for connection strings
- Modern `Microsoft.PowerPlatform.Dataverse.Client` package
- Supports `ILogger` and dependency injection patterns
- See `README-code-design.md` for architectural patterns

**appsettings.json structure:**
```json
{
  "ConnectionStrings": {
    "default": "AuthType=OAuth;Url=https://org.crm.dynamics.com;..."
  }
}
```

## Architecture Patterns

### PCF Control Lifecycle

All PCF controls follow this pattern in `index.ts`:

```typescript
export class ControlName implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    init(context, notifyOutputChanged, state, container): void { }
    updateView(context): void { }
    getOutputs(): IOutputs { }
    destroy(): void { }
}
```

- **init**: Called once when control is first loaded
- **updateView**: Called when any value in context changes
- **getOutputs**: Returns values to framework (for bound properties)
- **destroy**: Cleanup before control removal

React-based controls typically render components in `updateView()`.

### Dataverse C#-NETCore Pattern

Modern samples follow this structure:

```
Category/
├── appsettings.json          # Shared configuration
├── Utility.cs                # Shared helper methods
├── Sample1/
│   ├── Sample1.csproj
│   ├── Program.cs
│   └── README.md
└── Sample2/
    ├── Sample2.csproj
    ├── Program.cs
    └── README.md
```

**Connection Pattern:**
```csharp
// From appsettings.json
var connectionString = config.GetConnectionString("default");
var service = new ServiceClient(connectionString);
```

### Dataverse C# Framework Pattern

Legacy samples each have isolated `.sln` files with:
- **SampleProgram.cs** - Entry point
- **SampleMethod.cs** - Core logic
- **Helper-Code/** - Reusable utilities (SystemUserProvider, SampleHelpers)
- **Login-UX/** - WPF login form (ExampleLoginForm.xaml)

## Key Technologies

### PCF Stack
- **TypeScript** - Primary language for control logic
- **React** - For complex UI controls (see `*ReactControl` samples)
- **Fluent UI** - Microsoft's design system (FacepileReactControl, ChoicesPickerReactControl)
- **Webpack** - Bundling (via pcf-scripts)
- **MSBuild** - Solution packaging

### Dataverse SDK Evolution

| Technology | C# Legacy | C#-NETCore |
|------------|-----------|------------|
| Framework | .NET 4.7.2 | .NET 6.0+ |
| Client | `Microsoft.CrmSdk.CoreAssemblies` | `Microsoft.PowerPlatform.Dataverse.Client` |
| Config | App.config | appsettings.json |
| Auth | ADAL | Modern OAuth |
| DI | Manual | Extensions.DependencyInjection |
| Logging | Console | ILogger |

## Sample Categories

### Component Framework Categories
- **Standard Controls**: IncrementControl, LinearInputControl
- **React Controls**: ChoicesPickerReactControl, FacepileReactControl
- **Dataset Controls**: DataSetGrid, ModelDrivenGridControl (for grid/table data)
- **API Demonstrations**: DeviceApiControl, FormattingAPIControl, NavigationAPIControl
- **Advanced**: AngularJSFlipControl, PowerAppsGridCustomizerControl

### Dataverse Sample Categories
- **Activities**: Email, appointments, tasks
- **AttachmentAndAnnotationOperations**: File handling
- **BulkOperations**: Bulk delete, bulk data operations
- **FileOperations**: File column operations
- **ImageOperations**: Image column handling
- **Schema**: Metadata operations, entity creation
- **Search**: Dataverse search, elastic search
- **Security**: Role management, sharing, field security
- **ServiceClient**: Modern client usage patterns
- **Solutions**: Solution management and deployment

## PCF Platform Library Versions

When using React and Fluent UI as platform libraries (recommended — avoids bundling them into the control), the versions in `ControlManifest.Input.xml` must exactly match what the Power Apps platform ships. Using a version the platform doesn't recognise causes import to fail with:
> `platform library fluent_9_68_0 with version 9.68.0 is not supported by the platform`

**Supported versions (as of 2026-02):**

| Library | Version | `platform-library` name |
|---------|---------|------------------------|
| React   | `16.14.0` | `React` |
| Fluent UI v9 | `9.46.2` | `Fluent` |

> **Note:** `pac pcf init` currently generates Fluent at `9.68.0` — always correct this to `9.46.2` immediately after scaffolding. Also downgrade the matching npm dependency in `package.json` so local types reflect the same API surface the platform serves at runtime.

```xml
<resources>
  <code path="index.ts" order="1"/>
  <platform-library name="React" version="16.14.0" />
  <platform-library name="Fluent" version="9.46.2" />
</resources>
```

```json
"dependencies": {
  "react": "16.14.0",
  "@fluentui/react-components": "9.46.2"
}
```

## Common Pitfalls

1. **PCF builds fail**: Run `npm install` and `msbuild /t:restore` before building
2. **C# samples won't connect**: Update connection string in `App.config` or `appsettings.json`
3. **TypeScript errors in PCF**: Run `npm run refreshTypes` to update type definitions
4. **Missing dependencies**:
   - PCF: `npm install` + `msbuild /t:restore`
   - C#: `nuget restore` or `dotnet restore`
5. **PCF control not appearing**: Check ControlManifest.Input.xml namespace and version match solution references
6. **Fluent platform library import fails**: `pac pcf init` scaffolds Fluent at `9.68.0` which is unsupported — downgrade to `9.46.2` in both `ControlManifest.Input.xml` and `package.json`

## Testing Approach

- **PCF Controls**: Test harness via `npm start` - launches browser with control in test harness
- **Dataverse C# samples**: Standalone console apps - test by running directly against live environment
- **Integration**: Deploy PCF solutions to environment, create app/form to test control

## Shared Resources

- **dataverse/LoginUX/**: Reusable WPF login forms for C# samples
- **dataverse/SharedResources/**: Sample files and images used across multiple samples
- **component-framework/resources/**: PCF control templates

## Documentation Links

- [Power Apps Component Framework docs](https://learn.microsoft.com/power-apps/developer/component-framework/overview)
- [Dataverse developer docs](https://learn.microsoft.com/power-apps/developer/data-platform/)
- [Model-driven apps developer docs](https://learn.microsoft.com/power-apps/developer/model-driven-apps/)
