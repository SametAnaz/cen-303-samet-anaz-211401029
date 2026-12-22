// Samet Anaz — proje kartları, site listesi, arama ve kategori filtresi.
// Veriler data/*.json dosyalarından fetch + async/await ile alınır.
// Güvenlik: JSON'dan veya kullanıcıdan gelen hiçbir metin innerHTML ile yazılmaz;
// tüm öğeler createElement ile oluşturulur ve metinler textContent ile eklenir.

const PROJECTS_URL = "data/projects.json";
const SITES_URL = "data/sites.json";
const ALL_CATEGORIES = "tumu";

/* ---------- Ortak yardımcılar ---------- */

// JSON dosyasını getirir; sunucu hata kodu dönerse anlamlı bir hata fırlatır.
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sunucu ${response.status} kodu döndürdü`);
  }
  return response.json();
}

// Yükleniyor / hata / boş sonuç mesajını gösterir; mesaj boşsa alan CSS ile gizlenir.
function setStatus(statusElement, message, isError = false) {
  if (!statusElement) return;
  statusElement.textContent = message;
  statusElement.classList.toggle("is-error", isError);
}

// Yalnızca http(s) bağlantılarına izin verilir ("javascript:" gibi adresler engellenir).
function isSafeUrl(address) {
  try {
    const parsedUrl = new URL(address, window.location.href);
    return parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:";
  } catch {
    return false;
  }
}

// Bir öğeyi tek satırda oluşturmak için küçük yardımcı.
function createElementWithText(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createExternalLink(address, text, className) {
  const link = createElementWithText("a", className, text);
  link.href = address;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

// main.js'teki kaydırma animasyonuna yeni öğeleri de ekler (fonksiyon yoksa atlanır).
function revealIfAvailable(element) {
  if (typeof observeReveal === "function") {
    observeReveal(element);
  }
}

// Türkçe karakterlerle doğru çalışan küçük harfe çevirme (İ → i, I → ı).
function normalizeText(text) {
  return text.toLocaleLowerCase("tr-TR").trim();
}

/* ---------- Proje kartları ---------- */

// lazyImage: ana sayfada kartlar ekranın altında kaldığı için görseller geç yüklenir;
// projeler sayfasında kartlar ilk ekranda olduğundan hemen yüklenir (LCP gecikmesin).
function createProjectCard(project, lazyImage = false) {
  const card = createElementWithText("article", "project-card");

  const image = document.createElement("img");
  image.src = project.image;
  image.alt = project.imageAlt;
  image.width = 320;
  image.height = 200;
  if (lazyImage) image.loading = "lazy";
  card.append(image);

  const body = createElementWithText("div", "project-body");
  body.append(
    createElementWithText("p", "label", project.categories.join(" · ")),
    createElementWithText("h3", "", project.title),
    createElementWithText("p", "", project.summary)
  );

  const tagList = createElementWithText("ul", "tag-list");
  tagList.setAttribute("aria-label", `${project.title} teknolojileri`);
  project.tags.forEach((tagName) => {
    tagList.append(createElementWithText("li", "tag", tagName));
  });
  body.append(tagList);

  if (project.github && isSafeUrl(project.github)) {
    const links = createElementWithText("div", "project-links");
    links.append(createExternalLink(project.github, "GitHub deposu ↗"));
    body.append(links);
  }

  card.append(body);
  return card;
}

// animate: kartlar ilk yüklemede kaydırma animasyonuyla görünür; arama/filtre sırasında
// her tuş vuruşunda animasyon tekrar etmesin diye doğrudan gösterilir.
function renderProjects(container, projects, animate = false) {
  const lazyImages = container.id === "one-cikan-projeler";
  container.replaceChildren();
  projects.forEach((project) => {
    const card = createProjectCard(project, lazyImages);
    container.append(card);
    if (animate) revealIfAvailable(card);
  });
}

/* ---------- Ana sayfa: öne çıkan projeler ve site listesi ---------- */

async function loadFeaturedProjects(container) {
  const statusElement = document.getElementById("one-cikan-durum");
  setStatus(statusElement, "Projeler yükleniyor…");
  try {
    const projects = await fetchJson(PROJECTS_URL);
    renderProjects(container, projects.filter((project) => project.featured), true);
    setStatus(statusElement, "");
  } catch (error) {
    setStatus(statusElement, `Projeler yüklenemedi (${error.message}). Lütfen sayfayı yenileyin.`, true);
  }
}

function createSiteRow(site, index) {
  const listItem = document.createElement("li");
  const row = createElementWithText("article", "site-row");

  const number = createElementWithText("span", "mono", String(index + 1).padStart(2, "0"));
  const text = document.createElement("div");
  text.append(createElementWithText("h3", "", site.name), createElementWithText("p", "", site.description));

  row.append(number, text);
  if (isSafeUrl(site.url)) {
    // Bağlantı metni olarak "https://" olmadan alan adı gösterilir.
    const hostName = new URL(site.url).hostname;
    row.append(createExternalLink(site.url, `${hostName} ↗`, "mono"));
  }

  listItem.append(row);
  return listItem;
}

async function loadSites(listElement) {
  const statusElement = document.getElementById("site-durum");
  setStatus(statusElement, "Siteler yükleniyor…");
  try {
    const sites = await fetchJson(SITES_URL);
    listElement.replaceChildren(...sites.map(createSiteRow));
    setStatus(statusElement, "");
  } catch (error) {
    setStatus(statusElement, `Site listesi yüklenemedi (${error.message}).`, true);
  }
}

/* ---------- Projeler sayfası: arama ve kategori filtresi ---------- */

function projectMatches(project, searchText, category) {
  const inCategory = category === ALL_CATEGORIES || project.categories.includes(category);
  if (!inCategory) return false;
  if (!searchText) return true;

  const searchableText = normalizeText(
    [project.title, project.summary, ...project.categories, ...project.tags].join(" ")
  );
  return searchableText.includes(searchText);
}

// Kategori düğmeleri JSON'daki benzersiz kategorilerden üretilir.
function createFilterButtons(buttonGroup, projects) {
  const categories = [...new Set(projects.flatMap((project) => project.categories))];
  categories.sort((first, second) => first.localeCompare(second, "tr"));

  categories.forEach((category) => {
    const button = createElementWithText("button", "filter-button", category);
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("aria-pressed", "false");
    buttonGroup.append(button);
  });

  const allButton = buttonGroup.querySelector(`[data-category="${ALL_CATEGORIES}"]`);
  if (allButton) allButton.setAttribute("aria-pressed", "true");
}

async function loadProjectsPage(container) {
  const statusElement = document.getElementById("proje-durum");
  const searchInput = document.getElementById("proje-arama");
  const buttonGroup = document.querySelector(".filter-buttons");

  const filterState = { searchText: "", category: ALL_CATEGORIES };
  let allProjects = [];

  function applyFilters(animate = false) {
    const visibleProjects = allProjects.filter((project) =>
      projectMatches(project, filterState.searchText, filterState.category)
    );
    renderProjects(container, visibleProjects, animate);

    if (visibleProjects.length === 0) {
      setStatus(statusElement, "Aramanıza uygun proje bulunamadı. Farklı bir kelime veya kategori deneyin.");
    } else {
      setStatus(statusElement, "");
    }
  }

  setStatus(statusElement, "Projeler yükleniyor…");
  // Yüklenirken kartlar için yer ayrılır (CSS: [aria-busy]); böylece kartlar gelince
  // alttaki bölümler aşağı kaymaz.
  container.setAttribute("aria-busy", "true");
  try {
    allProjects = await fetchJson(PROJECTS_URL);
  } catch (error) {
    setStatus(statusElement, `Projeler yüklenemedi (${error.message}). Lütfen sayfayı yenileyin.`, true);
    return;
  } finally {
    container.removeAttribute("aria-busy");
  }

  createFilterButtons(buttonGroup, allProjects);
  applyFilters(true);

  // Arama: her tuş vuruşunda (input olayı) liste yeniden süzülür.
  searchInput.addEventListener("input", () => {
    filterState.searchText = normalizeText(searchInput.value);
    applyFilters();
  });

  // Kategori: düğme grubunda tek bir click dinleyicisi (olay yetkilendirme).
  buttonGroup.addEventListener("click", (event) => {
    const clickedButton = event.target.closest(".filter-button");
    if (!clickedButton) return;

    buttonGroup.querySelectorAll(".filter-button").forEach((button) => {
      const isSelected = button === clickedButton;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    filterState.category = clickedButton.dataset.category;
    applyFilters();
  });
}

/* ---------- Projeler sayfası: GitHub API'den depolar ---------- */

// Anahtarsız, herkese açık GitHub REST API uç noktası (saatte 60 istek sınırı vardır).
const GITHUB_REPOS_URL = "https://api.github.com/users/SametAnaz/repos?sort=updated&per_page=6";

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function createRepoItem(repo) {
  const listItem = createElementWithText("li", "repo-item");

  const title = document.createElement("h3");
  // API'den gelen adres yalnızca github.com'a aitse bağlantı yapılır.
  if (isSafeUrl(repo.html_url) && new URL(repo.html_url).hostname === "github.com") {
    title.append(createExternalLink(repo.html_url, repo.name));
  } else {
    title.textContent = repo.name;
  }

  const description = createElementWithText("p", "", repo.description || "Açıklama eklenmemiş.");

  const meta = createElementWithText("div", "repo-meta");
  if (repo.language) meta.append(createElementWithText("span", "", repo.language));
  meta.append(
    createElementWithText("span", "", `★ ${repo.stargazers_count}`),
    createElementWithText("span", "", `Güncellendi: ${formatDate(repo.updated_at)}`)
  );

  listItem.append(title, description, meta);
  return listItem;
}

// İstek sınırı aşıldığında GitHub 403 veya 429 döndürür; sınırın ne zaman sıfırlanacağı başlıkta yazar.
function describeGithubError(response) {
  const isLimitStatus = response.status === 403 || response.status === 429;
  const isRateLimited = isLimitStatus && response.headers.get("x-ratelimit-remaining") === "0";

  if (isRateLimited) {
    const resetSeconds = Number(response.headers.get("x-ratelimit-reset"));
    const resetTime = resetSeconds
      ? new Date(resetSeconds * 1000).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
      : "";
    return resetTime
      ? `GitHub istek sınırına ulaşıldı. Saat ${resetTime} sonrasında tekrar deneyin.`
      : "GitHub istek sınırına ulaşıldı. Biraz sonra tekrar deneyin.";
  }
  if (isLimitStatus) {
    // Başlık okunamasa da anahtarsız isteklerde 403/429 çoğunlukla istek sınırından kaynaklanır.
    return "GitHub isteği reddetti; saatlik istek sınırı dolmuş olabilir. Biraz sonra tekrar deneyin.";
  }
  return `GitHub depoları alınamadı (sunucu ${response.status} kodu döndürdü).`;
}

async function loadGithubRepos(listElement) {
  const statusElement = document.getElementById("github-durum");
  setStatus(statusElement, "GitHub depoları yükleniyor…");

  let response;
  try {
    response = await fetch(GITHUB_REPOS_URL, { headers: { Accept: "application/vnd.github+json" } });
  } catch {
    setStatus(statusElement, "GitHub'a bağlanılamadı. İnternet bağlantınızı kontrol edin.", true);
    return;
  }

  if (!response.ok) {
    setStatus(statusElement, describeGithubError(response), true);
    return;
  }

  try {
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new Error("Beklenmeyen yanıt biçimi");

    if (repos.length === 0) {
      setStatus(statusElement, "Henüz herkese açık depo bulunmuyor.");
      return;
    }
    listElement.replaceChildren(...repos.map(createRepoItem));
    setStatus(statusElement, "");
  } catch (error) {
    setStatus(statusElement, `GitHub yanıtı okunamadı (${error.message}).`, true);
  }
}

/* ---------- Başlatma ---------- */

// Bu dosya hem ana sayfada hem projeler sayfasında yüklenir; hangi öğe varsa o bölüm çalışır.
const featuredContainer = document.getElementById("one-cikan-projeler");
const siteListElement = document.getElementById("site-listesi");
const projectListContainer = document.getElementById("proje-listesi");
const githubListElement = document.getElementById("github-listesi");

if (featuredContainer) loadFeaturedProjects(featuredContainer);
if (siteListElement) loadSites(siteListElement);
if (projectListContainer) loadProjectsPage(projectListContainer);
if (githubListElement) loadGithubRepos(githubListElement);
