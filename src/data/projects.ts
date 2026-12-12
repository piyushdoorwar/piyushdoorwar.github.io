export type ProjectKind =
  | 'Android App'
  | 'Desktop App'
  | 'VS Code Extension'
  | 'Chrome Extension'
  | 'GNOME Extension'
  | 'API Client'
  | 'Docker Tool'
  | 'Toolkit'
  | 'Library'

export interface StatSource {
  /** GitHub "owner/repo" — used for aggregate release downloads. */
  githubRepo?: string
  /** VS Code Marketplace id "publisher.extension" — used for aggregate installs. */
  vscodeExtension?: string
}

export interface Project {
  /** Stable key used when rendering the project list. */
  id: string
  name: string
  kind: ProjectKind
  tagline: string
  description: string
  tags: string[]
  featured?: boolean
  website: string
  stats?: StatSource
}

export const projects: Project[] = [
  {
    id: 'lumyn',
    name: 'Lumyn Media Player',
    kind: 'Desktop App',
    tagline: 'A clean, cross-platform desktop media player.',
    description:
      'A modern media player focused on a distraction-free playback experience across platforms.',
    tags: ['Desktop', 'Cross-platform', 'Media'],
    featured: true,
    website: 'https://piyushdoorwar.com/lumyn-media-player/',
    stats: { githubRepo: 'piyushdoorwar/lumyn-media-player' },
  },
  {
    id: 'gitable',
    name: 'Gitable',
    kind: 'VS Code Extension',
    tagline: 'Smoother Git workflows, right inside VS Code.',
    description:
      'A VS Code extension that streamlines everyday Git actions so you stay in your editor and in flow.',
    tags: ['VS Code', 'Git', 'DX'],
    featured: true,
    website: 'https://gitable.piyushdoorwar.com/',
    stats: {
      vscodeExtension: 'piyushdoorwar.gitable',
      githubRepo: 'piyushdoorwar/gitable',
    },
  },
  {
    id: 'ahaarly',
    name: 'Ahaarly',
    kind: 'Android App',
    tagline: 'Log meals by describing them or taking a photo.',
    description:
      'Ahaarly uses Claude to estimate the nutrition. Review the numbers before saving your meal to Health Connect.',
    tags: ['Kotlin', 'Jetpack Compose', 'Health Connect'],
    website: 'https://ahaarly.piyushdoorwar.com/',
    stats: { githubRepo: 'piyushdoorwar/ahaarly' },
  },
  {
    id: 'npmll',
    name: 'npm LL',
    kind: 'VS Code Extension',
    tagline: 'Visual Studio-style npm package management in VS Code.',
    description:
      'A workspace-aware package manager for browsing dependencies, managing updates, and checking npm projects for vulnerabilities and deprecations.',
    tags: ['VS Code', 'npm', 'Node.js'],
    website: 'https://piyushdoorwar.com/npmll/',
    stats: {
      vscodeExtension: 'piyushdoorwar.npmll',
      githubRepo: 'piyushdoorwar/npmll',
    },
  },
  {
    id: 'nugetll',
    name: 'NuGet LL',
    kind: 'VS Code Extension',
    tagline: 'Visual Studio-style NuGet workflows in VS Code.',
    description:
      'A workspace-aware package manager for browsing NuGet packages, managing dependencies across .NET projects, and monitoring package health.',
    tags: ['VS Code', '.NET', 'NuGet'],
    website: 'https://piyushdoorwar.com/NuGetLL/',
    stats: {
      vscodeExtension: 'piyushdoorwar.getll',
      githubRepo: 'piyushdoorwar/NuGetLL',
    },
  },
  {
    id: 'askbetter',
    name: 'AskBetter',
    kind: 'Chrome Extension',
    tagline: 'Optimize your AI prompts on the fly.',
    description:
      'A Chrome extension that helps you write sharper prompts and get better answers from AI tools.',
    tags: ['Chrome', 'AI', 'Productivity'],
    website: 'https://piyushdoorwar.com/ask-better/',
    stats: { githubRepo: 'piyushdoorwar/ask-better' },
  },
  {
    id: 'transmux',
    name: 'Transmux',
    kind: 'Desktop App',
    tagline: 'Fast audio & video conversion on the desktop.',
    description:
      'A desktop audio/video converter built with .NET and Avalonia for a native cross-platform feel.',
    tags: ['.NET', 'Avalonia', 'Media'],
    website: 'https://piyushdoorwar.com/transmux/',
    stats: { githubRepo: 'piyushdoorwar/transmux' },
  },
  {
    id: 'fluxbar',
    name: 'FluxBar',
    kind: 'GNOME Extension',
    tagline: 'Live network speed, right in your GNOME top bar.',
    description:
      'A lightweight GNOME Shell extension that shows real-time network speed in the top bar.',
    tags: ['GNOME', 'Linux', 'Extension'],
    website: 'https://piyushdoorwar.com/fluxbar/',
    stats: { githubRepo: 'piyushdoorwar/fluxbar' },
  },
  {
    id: 'devtools',
    name: 'DevTools',
    kind: 'Toolkit',
    tagline: 'A lightweight everyday developer utility toolkit.',
    description:
      'A collection of small, fast developer utilities bundled into one lightweight toolkit.',
    tags: ['Developer Tools', 'Utilities'],
    website: 'https://devtools.piyushdoorwar.com/',
    stats: { githubRepo: 'piyushdoorwar/dev-tools' },
  },
  {
    id: 'yamlet',
    name: 'Yamlet',
    kind: 'API Client',
    tagline: 'A local API client built around Git-friendly YAML collections.',
    description:
      'Create and run HTTP requests in your browser, keep collections as readable files on disk, and run them from the CLI.',
    tags: ['API', 'YAML', 'Local-first'],
    website: 'https://yamlet.piyushdoorwar.com/',
    stats: { githubRepo: 'piyushdoorwar/yamlet' },
  },
  {
    id: 'dockyard',
    name: 'Dockyard',
    kind: 'Docker Tool',
    tagline: 'A visual home for your local Docker engine.',
    description:
      'Manage containers and Compose stacks in your browser, inspect logs and resource metrics, and discover apps in your repository.',
    tags: ['Docker', 'Compose', 'Local-first'],
    website: 'https://piyushdoorwar.com/dockyard/',
    stats: { githubRepo: 'piyushdoorwar/dockyard' },
  },
]
