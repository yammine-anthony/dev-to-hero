// Page /blog : affiche la liste des articles publiés

const postsEl = document.getElementById('posts');
const messageEl = document.getElementById('message');

async function loadPosts() {
  // La RLS ne laisse passer que les articles publiés pour les visiteurs
  const { data, error } = await db
    .from('blog_posts')
    .select('title, slug, excerpt, published_at')
    .eq('published', true)
    .order('published_at', { ascending: false });

  if (error) {
    console.error(error);
    messageEl.textContent = 'Could not load the posts. Please try again later.';
    return;
  }

  if (data.length === 0) {
    messageEl.textContent = 'No posts yet. Come back soon!';
    return;
  }

  messageEl.textContent = '';
  data.forEach(function (post) {
    postsEl.appendChild(createPostCard(post));
  });
}

// Construit la carte d'un article.
// On utilise textContent (et pas innerHTML) pour que le texte ne soit jamais interprété comme du HTML.
function createPostCard(post) {
  const card = document.createElement('a');
  card.className = 'post-card';
  card.href = '/post?slug=' + encodeURIComponent(post.slug);

  const date = document.createElement('div');
  date.className = 'post-date';
  date.textContent = formatDate(post.published_at);

  const title = document.createElement('h2');
  title.textContent = post.title;

  const excerpt = document.createElement('p');
  excerpt.className = 'post-excerpt';
  excerpt.textContent = post.excerpt || '';

  card.appendChild(date);
  card.appendChild(title);
  card.appendChild(excerpt);
  return card;
}

loadPosts();
