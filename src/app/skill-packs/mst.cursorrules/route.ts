import { buildSkillPack } from '@/lib/skill-pack';

export const revalidate = false;

export function GET() {
  return new Response(buildSkillPack(), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'content-disposition': 'attachment; filename=".cursorrules"',
    },
  });
}
