import type { CommentData } from '@/lib/data';
import { formatDateTime } from '@/lib/format';

// Yorumlar WordPress arşivinden salt-okunur olarak taşınmıştır (statik site).
export default function Comments({ comments }: { comments: CommentData[] }) {
  return (
    <section className="comments" id="yorumlar">
      <h2>{comments.length} Yorum</h2>
      {comments.map((c, i) => (
        <article className="comment" key={i}>
          <header className="comment-head">
            <strong>{c.author || 'Anonim'}</strong>
            <time dateTime={c.date}>{formatDateTime(c.date)}</time>
          </header>
          <div className="comment-body">
            {c.content.split(/\n+/).map((p, j) => (p.trim() ? <p key={j}>{p}</p> : null))}
          </div>
        </article>
      ))}
      <p className="comments-note">
        Yorum gönderimi arşiv sitesinde kapalıdır. Bize{' '}
        <a href="mailto:info@kanadaliyiz.com">e-posta</a> ile ulaşabilirsiniz.
      </p>
    </section>
  );
}
