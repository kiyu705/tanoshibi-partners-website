import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

/**
 * 公開する記事を新しい順で返す。
 * draft: true の記事と、日付（date）がまだ来ていない記事（公開の予約）は `npm run dev` のときだけ含める。
 * 予約した記事は、毎朝の自動デプロイ（.github/workflows/deploy.yml の schedule）で、その日の朝に出る。
 * 本番ビルドで下書きと予約中の記事も確認したいときは `SHOW_DRAFTS=true npm run build`。
 */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const showDrafts = import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === 'true';
  const today = todayInJapan();
  const posts = await getCollection('blog', ({ data }) => showDrafts || (!data.draft && isoDate(data.date) <= today));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** 表示用の日付（例：2026.12.06） */
export function formatDate(date: Date): string {
  return isoDate(date).replaceAll('-', '.');
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** 日本時間の今日（例：2026-12-06）。GitHub Actions の時計は UTC なので、日本の日付に直して比べる */
function todayInJapan(): string {
  return isoDate(new Date(Date.now() + 9 * 60 * 60 * 1000));
}
