// Page /admin : connexion et gestion des articles.
//
// Deux rôles :
//  - ADMIN  : voit, modifie, publie et supprime tous les articles ;
//  - AUTEUR : crée ses articles, modifie et supprime ses brouillons, les soumet à relecture.
//
// Les vrais droits sont vérifiés par l'API (src/policies/articles.policy.js).
// Ici, on cache seulement les boutons qui ne serviraient à rien : ce n'est pas de la sécurité.

// ── Éléments de la page ──
const loginSection = document.getElementById('login-section');
const adminSection = document.getElementById('admin-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const roleLabel = document.getElementById('role-label');
const logoutBtn = document.getElementById('logout-btn');
const newPostBtn = document.getElementById('new-post-btn');
const postsList = document.getElementById('posts-list');
const listMessage = document.getElementById('list-message');

const editorSection = document.getElementById('editor-section');
const editorTitle = document.getElementById('editor-title');
const postForm = document.getElementById('post-form');
const titleInput = document.getElementById('title');
const excerptInput = document.getElementById('excerpt');
const contentInput = document.getElementById('content');
const cancelBtn = document.getElementById('cancel-btn');
const formMessage = document.getElementById('form-message');

// ── État de la page ──
let currentUser = null;
let editingId = null; // id de l'article en cours de modification (null = nouvel article)

const STATUS_LABELS = { BROUILLON: 'Draft', RELECTURE: 'In review', PUBLIE: 'Published' };

// Changements de statut proposés à chaque rôle (même matrice que l'API).
const STATUS_ACTIONS = {
  AUTEUR: {
    BROUILLON: [{ to: 'RELECTURE', label: 'Submit for review' }],
    RELECTURE: [{ to: 'BROUILLON', label: 'Withdraw' }],
    PUBLIE: [],
  },
  ADMIN: {
    BROUILLON: [{ to: 'RELECTURE', label: 'Submit for review' }, { to: 'PUBLIE', label: 'Publish' }],
    RELECTURE: [{ to: 'BROUILLON', label: 'Send back to draft' }, { to: 'PUBLIE', label: 'Publish' }],
    PUBLIE: [{ to: 'BROUILLON', label: 'Unpublish' }],
  },
};

function isAdmin() {
  return currentUser.role === 'ADMIN';
}

// Un auteur ne modifie et ne supprime que ses brouillons ; l'admin, tout.
function canEditOrDelete(post) {
  return isAdmin() || post.status === 'BROUILLON';
}

// ── Démarrage : la session est-elle encore valide ? ──
async function init() {
  try {
    const data = await api('GET', '/auth/me');
    showAdmin(data.user);
  } catch (error) {
    showLogin();
  }
}

function showLogin() {
  loginSection.hidden = false;
  adminSection.hidden = true;
}

function showAdmin(user) {
  currentUser = user;
  roleLabel.textContent = 'Signed in as ' + user.pseudo + ' (' + user.role + ')';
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

  try {
    const data = await api('POST', '/auth/login', { email: email, password: password });
    document.getElementById('password').value = '';
    showAdmin(data.user);
  } catch (error) {
    if (error.status === 429) {
      loginError.textContent = 'Too many attempts. Please try again in 15 minutes.';
    } else {
      loginError.textContent = 'Wrong email or password.';
    }
  }
});

logoutBtn.addEventListener('click', async function () {
  await api('POST', '/auth/logout');
  currentUser = null;
  resetForm();
  showLogin();
});

// ── Liste des articles ──
// L'API ne renvoie à un auteur que ses propres articles.
async function loadPosts() {
  postsList.textContent = '';
  listMessage.textContent = 'Loading...';

  let data;
  try {
    data = await api('GET', '/manage/articles');
  } catch (error) {
    console.error(error);
    listMessage.textContent = 'Could not load the posts.';
    return;
  }

  if (data.items.length === 0) {
    listMessage.textContent = 'No posts yet.';
    return;
  }

  listMessage.textContent = '';
  data.items.forEach(function (post) {
    postsList.appendChild(createRow(post));
  });
}

function createButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function createRow(post) {
  const row = document.createElement('div');
  row.className = 'post-row';

  const title = document.createElement('div');
  title.className = 'post-row-title';
  title.textContent = post.title;

  const badge = document.createElement('span');
  badge.className = 'badge status-' + post.status.toLowerCase();
  badge.textContent = STATUS_LABELS[post.status];
  title.appendChild(badge);

  const actions = document.createElement('div');
  actions.className = 'row-actions';

  if (post.status === 'PUBLIE') {
    const viewLink = document.createElement('a');
    viewLink.href = '/post?slug=' + encodeURIComponent(post.slug);
    viewLink.textContent = 'View';
    viewLink.className = 'btn btn-secondary';
    actions.appendChild(viewLink);
  }

  if (canEditOrDelete(post)) {
    actions.appendChild(createButton('Edit', 'btn btn-secondary', function () {
      startEdit(post.id);
    }));
  }

  STATUS_ACTIONS[currentUser.role][post.status].forEach(function (action) {
    actions.appendChild(createButton(action.label, 'btn btn-secondary', function () {
      changeStatus(post.id, action.to);
    }));
  });

  if (canEditOrDelete(post)) {
    actions.appendChild(createButton('Delete', 'btn btn-danger', function () {
      deletePost(post.id, post.title);
    }));
  }

  row.appendChild(title);
  row.appendChild(actions);
  return row;
}

async function changeStatus(id, status) {
  listMessage.textContent = '';
  try {
    await api('POST', '/manage/articles/' + id + '/status', { status: status });
  } catch (error) {
    listMessage.textContent = error.message;
    return;
  }
  loadPosts();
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
  formMessage.textContent = '';
  editorSection.hidden = true;
}

async function startEdit(id) {
  // On recharge l'article complet : la liste ne contient pas le contenu.
  let post;
  try {
    post = await api('GET', '/manage/articles/' + id);
  } catch (error) {
    listMessage.textContent = 'Could not load this post.';
    return;
  }

  editingId = post.id;
  titleInput.value = post.title;
  excerptInput.value = post.excerpt || '';
  contentInput.value = post.content;

  editorTitle.textContent = 'Edit post';
  formMessage.textContent = '';
  editorSection.hidden = false;
  editorSection.scrollIntoView({ behavior: 'smooth' });
}

postForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  formMessage.textContent = '';

  // Le slug est fabriqué par l'API à partir du titre, et le statut ne se
  // change que par les boutons de la liste : le formulaire n'envoie que le texte.
  let excerpt = excerptInput.value.trim();
  if (excerpt === '') {
    excerpt = null;
  }
  const post = {
    title: titleInput.value.trim(),
    excerpt: excerpt,
    content: contentInput.value,
  };

  try {
    if (editingId) {
      await api('PATCH', '/manage/articles/' + editingId, post);
    } else {
      await api('POST', '/manage/articles', post);
    }
  } catch (error) {
    formMessage.textContent = error.message;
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

  try {
    await api('DELETE', '/manage/articles/' + id);
  } catch (error) {
    listMessage.textContent = error.message;
    return;
  }
  loadPosts();
}

init();
