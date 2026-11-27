/** Static catalogs: technologies, social networks and GitHub language colors. */

export interface Tech {
  id: string;
  label: string;
  /** simple-icons slug used by shields.io (`logo=`). */
  logo: string;
  /** Brand color (hex without #). */
  color: string;
  /** skillicons.dev id, when available. */
  icon?: string;
}

const t = (id: string, label: string, logo: string, color: string, icon?: string): Tech => ({ id, label, logo, color, icon });

export const TECH: Tech[] = [
  t('javascript', 'JavaScript', 'javascript', 'F7DF1E', 'js'),
  t('typescript', 'TypeScript', 'typescript', '3178C6', 'ts'),
  t('python', 'Python', 'python', '3776AB', 'py'),
  t('java', 'Java', 'openjdk', 'ED8B00', 'java'),
  t('kotlin', 'Kotlin', 'kotlin', '7F52FF', 'kotlin'),
  t('swift', 'Swift', 'swift', 'F05138', 'swift'),
  t('go', 'Go', 'go', '00ADD8', 'go'),
  t('rust', 'Rust', 'rust', '000000', 'rust'),
  t('c', 'C', 'c', 'A8B9CC', 'c'),
  t('cpp', 'C++', 'cplusplus', '00599C', 'cpp'),
  t('csharp', 'C#', 'dotnet', '512BD4', 'cs'),
  t('php', 'PHP', 'php', '777BB4', 'php'),
  t('ruby', 'Ruby', 'ruby', 'CC342D', 'ruby'),
  t('dart', 'Dart', 'dart', '0175C2', 'dart'),
  t('scala', 'Scala', 'scala', 'DC322F', 'scala'),
  t('elixir', 'Elixir', 'elixir', '4B275F', 'elixir'),
  t('haskell', 'Haskell', 'haskell', '5D4F85', 'haskell'),
  t('lua', 'Lua', 'lua', '2C2D72', 'lua'),
  t('r', 'R', 'r', '276DC3', 'r'),
  t('zig', 'Zig', 'zig', 'F7A41D', 'zig'),
  t('bash', 'Bash', 'gnubash', '4EAA25', 'bash'),
  t('html', 'HTML5', 'html5', 'E34F26', 'html'),
  t('css', 'CSS3', 'css', '1572B6', 'css'),
  t('sass', 'Sass', 'sass', 'CC6699', 'sass'),
  t('tailwind', 'Tailwind CSS', 'tailwindcss', '06B6D4', 'tailwind'),
  t('react', 'React', 'react', '61DAFB', 'react'),
  t('nextjs', 'Next.js', 'nextdotjs', '000000', 'nextjs'),
  t('vue', 'Vue.js', 'vuedotjs', '4FC08D', 'vue'),
  t('nuxt', 'Nuxt', 'nuxt', '00DC82', 'nuxtjs'),
  t('angular', 'Angular', 'angular', 'DD0031', 'angular'),
  t('svelte', 'Svelte', 'svelte', 'FF3E00', 'svelte'),
  t('solid', 'SolidJS', 'solid', '2C4F7C', 'solidjs'),
  t('astro', 'Astro', 'astro', 'BC52EE', 'astro'),
  t('redux', 'Redux', 'redux', '764ABC', 'redux'),
  t('nodejs', 'Node.js', 'nodedotjs', '5FA04E', 'nodejs'),
  t('deno', 'Deno', 'deno', '000000', 'deno'),
  t('bun', 'Bun', 'bun', '000000', 'bun'),
  t('express', 'Express', 'express', '000000', 'express'),
  t('nestjs', 'NestJS', 'nestjs', 'E0234E', 'nestjs'),
  t('django', 'Django', 'django', '092E20', 'django'),
  t('flask', 'Flask', 'flask', '000000', 'flask'),
  t('fastapi', 'FastAPI', 'fastapi', '009688', 'fastapi'),
  t('spring', 'Spring', 'spring', '6DB33F', 'spring'),
  t('laravel', 'Laravel', 'laravel', 'FF2D20', 'laravel'),
  t('symfony', 'Symfony', 'symfony', '000000', 'symfony'),
  t('rails', 'Rails', 'rubyonrails', 'D30001', 'rails'),
  t('dotnet', '.NET', 'dotnet', '512BD4', 'dotnet'),
  t('flutter', 'Flutter', 'flutter', '02569B', 'flutter'),
  t('reactnative', 'React Native', 'react', '61DAFB', 'react'),
  t('electron', 'Electron', 'electron', '47848F', 'electron'),
  t('tauri', 'Tauri', 'tauri', '24C8D8', 'tauri'),
  t('graphql', 'GraphQL', 'graphql', 'E10098', 'graphql'),
  t('postgresql', 'PostgreSQL', 'postgresql', '4169E1', 'postgres'),
  t('mysql', 'MySQL', 'mysql', '4479A1', 'mysql'),
  t('mongodb', 'MongoDB', 'mongodb', '47A248', 'mongodb'),
  t('redis', 'Redis', 'redis', 'FF4438', 'redis'),
  t('sqlite', 'SQLite', 'sqlite', '003B57', 'sqlite'),
  t('elasticsearch', 'Elasticsearch', 'elasticsearch', '005571', 'elasticsearch'),
  t('prisma', 'Prisma', 'prisma', '2D3748', 'prisma'),
  t('firebase', 'Firebase', 'firebase', 'DD2C00', 'firebase'),
  t('supabase', 'Supabase', 'supabase', '3FCF8E', 'supabase'),
  t('docker', 'Docker', 'docker', '2496ED', 'docker'),
  t('kubernetes', 'Kubernetes', 'kubernetes', '326CE5', 'kubernetes'),
  t('terraform', 'Terraform', 'terraform', '844FBA', 'terraform'),
  t('aws', 'AWS', 'amazonwebservices', '232F3E', 'aws'),
  t('gcp', 'Google Cloud', 'googlecloud', '4285F4', 'gcp'),
  t('azure', 'Azure', 'microsoftazure', '0078D4', 'azure'),
  t('cloudflare', 'Cloudflare', 'cloudflare', 'F38020', 'cloudflare'),
  t('vercel', 'Vercel', 'vercel', '000000', 'vercel'),
  t('netlify', 'Netlify', 'netlify', '00C7B7', 'netlify'),
  t('nginx', 'NGINX', 'nginx', '009639', 'nginx'),
  t('linux', 'Linux', 'linux', 'FCC624', 'linux'),
  t('git', 'Git', 'git', 'F05032', 'git'),
  t('githubactions', 'GitHub Actions', 'githubactions', '2088FF', 'githubactions'),
  t('jest', 'Jest', 'jest', 'C21325', 'jest'),
  t('vitest', 'Vitest', 'vitest', '6E9F18', 'vitest'),
  t('cypress', 'Cypress', 'cypress', '69D3A7', 'cypress'),
  t('vite', 'Vite', 'vite', '646CFF', 'vite'),
  t('webpack', 'Webpack', 'webpack', '8DD6F9', 'webpack'),
  t('figma', 'Figma', 'figma', 'F24E1E', 'figma'),
  t('tensorflow', 'TensorFlow', 'tensorflow', 'FF6F00', 'tensorflow'),
  t('pytorch', 'PyTorch', 'pytorch', 'EE4C2C', 'pytorch'),
  t('sklearn', 'scikit-learn', 'scikitlearn', 'F7931E', 'sklearn'),
  t('pandas', 'pandas', 'pandas', '150458'),
  t('numpy', 'NumPy', 'numpy', '013243'),
  t('jupyter', 'Jupyter', 'jupyter', 'F37626'),
  t('unity', 'Unity', 'unity', '000000', 'unity'),
  t('godot', 'Godot', 'godotengine', '478CBF', 'godot'),
  t('blender', 'Blender', 'blender', 'E87D0D', 'blender'),
  t('neovim', 'Neovim', 'neovim', '57A143', 'neovim'),
  t('vscode', 'VS Code', 'visualstudiocode', '007ACC', 'vscode'),
];

const TECH_BY_ID = new Map(TECH.map((x) => [x.id, x]));

/** Unknown ids become a plain badge with the id as label (lets users add anything). */
export function getTech(id: string): Tech {
  return TECH_BY_ID.get(id) ?? { id, label: id, logo: id.toLowerCase().replace(/[^a-z0-9]/g, ''), color: '555555' };
}

export interface SocialNetwork {
  id: string;
  label: string;
  logo: string;
  color: string;
  icon?: string;
  /** Builds a URL from a username; full URLs are used as-is. */
  url: (value: string) => string;
}

const handle = (v: string) => v.replace(/^@/, '');

export const SOCIALS: Record<string, SocialNetwork> = {
  github: { id: 'github', label: 'GitHub', logo: 'github', color: '181717', icon: 'github', url: (v) => `https://github.com/${handle(v)}` },
  linkedin: { id: 'linkedin', label: 'LinkedIn', logo: 'linkedin', color: '0A66C2', icon: 'linkedin', url: (v) => `https://www.linkedin.com/in/${handle(v)}` },
  x: { id: 'x', label: 'X', logo: 'x', color: '000000', icon: 'twitter', url: (v) => `https://x.com/${handle(v)}` },
  mastodon: {
    id: 'mastodon',
    label: 'Mastodon',
    logo: 'mastodon',
    color: '6364FF',
    icon: 'mastodon',
    url: (v) => {
      const m = v.match(/^@?([^@]+)@(.+)$/);
      return m ? `https://${m[2]}/@${m[1]}` : `https://mastodon.social/@${handle(v)}`;
    },
  },
  bluesky: { id: 'bluesky', label: 'Bluesky', logo: 'bluesky', color: '0285FF', url: (v) => `https://bsky.app/profile/${handle(v)}` },
  youtube: { id: 'youtube', label: 'YouTube', logo: 'youtube', color: 'FF0000', url: (v) => `https://www.youtube.com/@${handle(v)}` },
  twitch: { id: 'twitch', label: 'Twitch', logo: 'twitch', color: '9146FF', url: (v) => `https://www.twitch.tv/${handle(v)}` },
  devto: { id: 'devto', label: 'dev.to', logo: 'devdotto', color: '0A0A0A', icon: 'devto', url: (v) => `https://dev.to/${handle(v)}` },
  medium: { id: 'medium', label: 'Medium', logo: 'medium', color: '000000', url: (v) => `https://medium.com/@${handle(v)}` },
  hashnode: { id: 'hashnode', label: 'Hashnode', logo: 'hashnode', color: '2962FF', url: (v) => `https://hashnode.com/@${handle(v)}` },
  stackoverflow: { id: 'stackoverflow', label: 'Stack Overflow', logo: 'stackoverflow', color: 'F58025', icon: 'stackoverflow', url: (v) => `https://stackoverflow.com/users/${handle(v)}` },
  telegram: { id: 'telegram', label: 'Telegram', logo: 'telegram', color: '26A5E4', url: (v) => `https://t.me/${handle(v)}` },
  discord: { id: 'discord', label: 'Discord', logo: 'discord', color: '5865F2', icon: 'discord', url: (v) => `https://discord.com/users/${handle(v)}` },
  instagram: { id: 'instagram', label: 'Instagram', logo: 'instagram', color: 'E4405F', icon: 'instagram', url: (v) => `https://www.instagram.com/${handle(v)}` },
  kaggle: { id: 'kaggle', label: 'Kaggle', logo: 'kaggle', color: '20BEFF', url: (v) => `https://www.kaggle.com/${handle(v)}` },
  leetcode: { id: 'leetcode', label: 'LeetCode', logo: 'leetcode', color: 'FFA116', url: (v) => `https://leetcode.com/u/${handle(v)}` },
  website: { id: 'website', label: 'Website', logo: 'googlechrome', color: '4285F4', url: (v) => (/^https?:\/\//.test(v) ? v : `https://${v}`) },
  email: { id: 'email', label: 'Email', logo: 'gmail', color: 'EA4335', icon: 'gmail', url: (v) => (v.startsWith('mailto:') ? v : `mailto:${v}`) },
};

export function socialUrl(network: string, value: string): string {
  const v = value.trim();
  if (/^(https?:|mailto:)/i.test(v)) return v;
  return (SOCIALS[network] ?? SOCIALS.website).url(v);
}

/** Subset of GitHub linguist colors (used when the public API gives no color). */
export const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Go: '#00ADD8',
  Rust: '#dea584',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Dart: '#00B4AB',
  Scala: '#c22d40',
  Elixir: '#6e4a7e',
  Haskell: '#5e5086',
  Lua: '#000080',
  R: '#198CE7',
  Zig: '#ec915c',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Astro: '#ff5a03',
  'Jupyter Notebook': '#DA5B0B',
  Dockerfile: '#384d54',
  HCL: '#844FBA',
  Nix: '#7e7eff',
  MDX: '#fcb32c',
  Markdown: '#083fa1',
  'Objective-C': '#438eff',
  Perl: '#0298c3',
  Clojure: '#db5855',
  OCaml: '#ef7a08',
  Solidity: '#AA6746',
  'Vim Script': '#199f4b',
  PowerShell: '#012456',
  Makefile: '#427819',
  GDScript: '#355570',
};

export const languageColor = (name: string) => LANGUAGE_COLORS[name] ?? '#8b949e';
