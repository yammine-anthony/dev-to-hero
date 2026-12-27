// Page /blog : affiche la liste des articles publiés

const postsEl = document.getElementById('posts');
const messageEl = document.getElementById('message');

async function loadPosts() {
  // L'API ne renvoie que les articles publiés, du plus récent au plus ancien.
  let data;
  try {
    data = await api('GET', '/articles');
  } catch (error) {
    console.error(error);
    messageEl.textContent = 'Could not load the posts. Please try again later.';
    return;
  }

  const posts = data.items;
  if (posts.length === 0) {
    messageEl.textContent = 'No posts yet. Come back soon!';
    return;
  }

  messageEl.textContent = '';
  posts.forEach(function (post) {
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
