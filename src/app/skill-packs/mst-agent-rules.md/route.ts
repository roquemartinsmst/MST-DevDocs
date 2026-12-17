import { buildSkillPack } from '@/lib/skill-pack';

export const revalidate = false;

export function GET() {
  return new Response(buildSkillPack(), {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'content-disposition': 'attachment; filename="mst-agent-rules.md"',
    },
  });
}
