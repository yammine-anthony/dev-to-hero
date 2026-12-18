// Page /post?slug=mon-article : affiche un article

const titleEl = document.getElementById('post-title');
const dateEl = document.getElementById('post-date');
const contentEl = document.getElementById('post-content');
const messageEl = document.getElementById('message');

// On lit le slug dans l'URL : /post?slug=mon-article
const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');

async function loadPost() {
  if (!slug) {
    showError('No post selected.');
    return;
  }

  const { data, error } = await db
    .from('blog_posts')
    .select('title, content, published_at')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) {
    console.error(error);
    showError('Could not load this post. Please try again later.');
    return;
  }

  if (!data) {
    showError('Post not found.');
    return;
  }

  document.title = data.title + ' — Dev to Hero';
  titleEl.textContent = data.title;
  dateEl.textContent = formatDate(data.published_at);

  // Le contenu est du texte brut : un paragraphe par bloc séparé par une ligne vide.
  // On crée des <p> avec textContent, donc aucun HTML n'est exécuté (pas de faille XSS).
  const blocks = data.content.split(/\n\s*\n/);
  blocks.forEach(function (block) {
    const text = block.trim();
    if (text === '') {
      return;
    }
    const p = document.createElement('p');
    p.textContent = text;
    contentEl.appendChild(p);
  });
}

function showError(text) {
  titleEl.textContent = '';
  messageEl.textContent = text;
}

loadPost();
