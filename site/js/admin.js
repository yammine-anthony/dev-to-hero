// Page /admin : connexion + gestion des articles
//
// Deux rôles :
//  - admin  : voit, modifie et supprime tous les articles
//  - author : crée et modifie seulement ses propres articles
//
// Les vrais droits sont dans les règles RLS de Supabase.
// Ici on cache juste les boutons qui ne servent à rien, ce n'est pas de la sécurité.

// ── Éléments de la page ──
const loginSection = document.getElementById('login-section');
const adminSection = document.getElementById('admin-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const roleLabel = document.getElementById('role-label');
const logoutBtn = document.getElementById('logout-btn');
const newPostBtn = document.getElementById('new-post-btn');
const postsList = document.getElementById('posts-list');

const editorSection = document.getElementById('editor-section');
const editorTitle = document.getElementById('editor-title');
const postForm = document.getElementById('post-form');
const titleInput = document.getElementById('title');
const slugInput = document.getElementById('slug');
const excerptInput = document.getElementById('excerpt');
const contentInput = document.getElementById('content');
const publishedInput = document.getElementById('published');
const cancelBtn = document.getElementById('cancel-btn');
const formMessage = document.getElementById('form-message');

// ── État de la page ──
let currentUser = null;
let currentRole = null;
let editingId = null;          // id de l'article en cours de modification (null = nouvel article)
let editingPublishedAt = null; // date de publication déjà enregistrée (si elle existe)

// ── Démarrage ──
async function init() {
  // Si l'utilisateur s'est déjà connecté, Supabase retrouve sa session
  const { data } = await db.auth.getSession();
  if (data.session) {
    await showAdmin(data.session.user);
  } else {
    showLogin();
  }
}

function showLogin() {
  loginSection.hidden = false;
  adminSection.hidden = true;
}

async function showAdmin(user) {
  // On récupère le rôle. La RLS ne renvoie que la ligne de l'utilisateur connecté.
  const { data, error } = await db
    .from('blog_user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) {
    // Connecté, mais sans rôle sur le blog : on le déconnecte
    await db.auth.signOut();
    showLogin();
    loginError.textContent = 'This account has no access to the blog admin.';
    return;
  }

  currentUser = user;
  currentRole = data.role;
  roleLabel.textContent = 'Signed in as ' + user.email + ' (' + currentRole + ')';

  loginSection.hidden = true;
  adminSection.hidden = false;
  editorSection.hidden = true;
  loadPosts();
}

// ── Connexion / déconnexion ──
loginForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  loginError.textContent = '';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const { data, error } = await db.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    loginError.textContent = 'Wrong email or password.';
    return;
  }

  document.getElementById('password').value = '';
  await showAdmin(data.user);
});

logoutBtn.addEventListener('click', async function () {
  await db.auth.signOut();
  currentUser = null;
  currentRole = null;
  resetForm();
  showLogin();
});

// ── Liste des articles ──
async function loadPosts() {
  postsList.textContent = 'Loading...';

  let query = db
    .from('blog_posts')
    .select('id, title, slug, published, author_id, created_at')
    .order('created_at', { ascending: false });

  // Un author ne voit que ses articles dans la liste (l'admin voit tout)
  if (currentRole !== 'admin') {
    query = query.eq('author_id', currentUser.id);
  }

  const { data, error } = await query;

  if (error) {
    console.error(error);
    postsList.textContent = 'Could not load the posts.';
    return;
  }

  postsList.textContent = '';
  if (data.length === 0) {
    postsList.textContent = 'No posts yet.';
    return;
  }

  data.forEach(function (post) {
    postsList.appendChild(createRow(post));
  });
}

function createRow(post) {
  const row = document.createElement('div');
  row.className = 'post-row';

  const title = document.createElement('div');
  title.className = 'post-row-title';
  title.textContent = post.title;

  const badge = document.createElement('span');
  badge.className = 'badge ' + (post.published ? 'published' : 'draft');
  badge.textContent = post.published ? 'Published' : 'Draft';
  title.appendChild(badge);

  const actions = document.createElement('div');
  actions.className = 'row-actions';

  if (post.published) {
    const viewLink = document.createElement('a');
    viewLink.href = '/post?slug=' + encodeURIComponent(post.slug);
    viewLink.textContent = 'View';
    viewLink.className = 'btn btn-secondary';
    viewLink.style.textDecoration = 'none';
    actions.appendChild(viewLink);
  }

  const editBtn = document.createElement('button');
  editBtn.className = 'btn btn-secondary';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', function () {
    startEdit(post.id);
  });
  actions.appendChild(editBtn);

  // Seul l'admin peut supprimer (la RLS le vérifie aussi côté base)
  if (currentRole === 'admin') {
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', function () {
      deletePost(post.id, post.title);
    });
    actions.appendChild(deleteBtn);
  }

  row.appendChild(title);
  row.appendChild(actions);
  return row;
}

// ── Formulaire ──
newPostBtn.addEventListener('click', function () {
  resetForm();
  editorTitle.textContent = 'New post';
  editorSection.hidden = false;
  titleInput.focus();
});

cancelBtn.addEventListener('click', function () {
  resetForm();
});

function resetForm() {
  postForm.reset();
  editingId = null;
  editingPublishedAt = null;
  formMessage.textContent = '';
  editorSection.hidden = true;
}

async function startEdit(id) {
  // On recharge l'article complet (la liste ne contient pas le contenu)
  const { data, error } = await db
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error(error);
    alert('Could not load this post.');
    return;
  }

  editingId = data.id;
  editingPublishedAt = data.published_at;

  titleInput.value = data.title;
  slugInput.value = data.slug;
  excerptInput.value = data.excerpt || '';
  contentInput.value = data.content;
  publishedInput.checked = data.published;

  editorTitle.textContent = 'Edit post';
  formMessage.textContent = '';
  editorSection.hidden = false;
  editorSection.scrollIntoView({ behavior: 'smooth' });
}

postForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  formMessage.textContent = '';

  const title = titleInput.value.trim();
  let slug = slugInput.value.trim();
  if (slug === '') {
    slug = slugify(title);
  }

  if (title === '' || slug === '') {
    formMessage.textContent = 'The title is required.';
    return;
  }

  const post = {
    title: title,
    slug: slug,
    excerpt: excerptInput.value.trim(),
    content: contentInput.value,
    published: publishedInput.checked,
    updated_at: new Date().toISOString()
  };

  // La date de publication est fixée la première fois qu'on publie l'article
  if (post.published && !editingPublishedAt) {
    post.published_at = new Date().toISOString();
  }

  let result;
  if (editingId) {
    result = await db.from('blog_posts').update(post).eq('id', editingId);
  } else {
    post.author_id = currentUser.id;
    result = await db.from('blog_posts').insert(post);
  }

  if (result.error) {
    console.error(result.error);
    if (result.error.code === '23505') {
      // 23505 = valeur déjà utilisée dans une colonne unique (ici le slug)
      formMessage.textContent = 'This slug is already used by another post.';
    } else {
      formMessage.textContent = 'Could not save the post: ' + result.error.message;
    }
    return;
  }

  resetForm();
  loadPosts();
});

// ── Suppression ──
async function deletePost(id, title) {
  const ok = confirm('Delete "' + title + '"? This cannot be undone.');
  if (!ok) {
    return;
  }

  const { error } = await db.from('blog_posts').delete().eq('id', id);

  if (error) {
    console.error(error);
    alert('Could not delete this post.');
    return;
  }

  loadPosts();
}

init();
