// Samet Anaz — CEN303 final projesi ortak JavaScript dosyası
// Bu dosya <head> içinde ertelenmeden (defer olmadan) yüklenir; böylece tema sınıfı
// sayfa çizilmeden önce eklenir. DOM'a bağlı işler DOMContentLoaded olayını bekler.

const rootElement = document.documentElement;

// CSS'in JavaScript'e bağlı kuralları (mobil menünün katlanması gibi) .js sınıfına bakar.
rootElement.classList.add("js");

/* ---------- Karanlık mod ---------- */

const themeStorageKey = "tema";
const darkSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

// localStorage gizli pencerede veya engellendiğinde hata verebilir; bu durumda tema yalnızca bu oturumda geçerli olur.
function readSavedTheme() {
  try {
    return localStorage.getItem(themeStorageKey);
  } catch {
    return null;
  }
}

function saveTheme(themeName) {
  try {
    localStorage.setItem(themeStorageKey, themeName);
  } catch {
    // Kaydedilemezse sessizce devam edilir.
  }
}

function applyTheme(themeName) {
  rootElement.classList.toggle("dark", themeName === "dark");
}

function updateThemeButton(themeButton) {
  const isDark = rootElement.classList.contains("dark");
  themeButton.setAttribute("aria-pressed", String(isDark));
  themeButton.setAttribute("aria-label", isDark ? "Açık temaya geç" : "Karanlık temaya geç");
}

// Kayıtlı tercih yoksa işletim sisteminin tercihi kullanılır.
// Bu satır sayfa çizilmeden önce çalıştığı için açık temadan karanlığa "yanıp sönme" olmaz.
applyTheme(readSavedTheme() || (darkSchemeQuery.matches ? "dark" : "light"));

function setupThemeToggle() {
  const themeButton = document.querySelector(".theme-toggle");
  if (!themeButton) return;

  updateThemeButton(themeButton);

  themeButton.addEventListener("click", () => {
    const nextTheme = rootElement.classList.contains("dark") ? "light" : "dark";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
    updateThemeButton(themeButton);
  });

  // Kullanıcı siteden bir seçim yapmadıysa sistem teması değişince site de değişir.
  darkSchemeQuery.addEventListener("change", (event) => {
    if (!readSavedTheme()) {
      applyTheme(event.matches ? "dark" : "light");
      updateThemeButton(themeButton);
    }
  });
}

/* ---------- Mobil menü ---------- */

const mobileBreakpoint = window.matchMedia("(max-width: 600px)");

function setMenuOpen(menuButton, navigation, isOpen) {
  navigation.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
}

function setupMobileMenu() {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("ana-menu");
  if (!menuButton || !navigation) return;

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(menuButton, navigation, !isOpen);
  });

  // Bir bağlantıya tıklanınca menü kapanır.
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(menuButton, navigation, false);
    }
  });

  // Escape tuşu menüyü kapatır ve odağı düğmeye geri verir.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("is-open")) {
      setMenuOpen(menuButton, navigation, false);
      menuButton.focus();
    }
  });

  // Ekran telefondan büyüdüğünde açık kalan menü sıfırlanır.
  mobileBreakpoint.addEventListener("change", (event) => {
    if (!event.matches) {
      setMenuOpen(menuButton, navigation, false);
    }
  });
}

/* ---------- Kaydırınca görünme animasyonu ---------- */

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const revealSelector = ".hero, .materials, .page-header, .sheet, .closing";

// Tarayıcı desteklemiyorsa veya kullanıcı hareketi azaltmak istiyorsa gözlemci oluşturulmaz.
const revealObserver =
  "IntersectionObserver" in window && !reducedMotionQuery.matches
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      )
    : null;

// Diğer betikler (ör. JSON'dan oluşturulan proje kartları) de bu fonksiyonu kullanabilir.
function observeReveal(element) {
  if (!revealObserver) return;
  element.classList.add("reveal");
  revealObserver.observe(element);
}

function setupRevealAnimations() {
  document.querySelectorAll(revealSelector).forEach(observeReveal);
}

document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupMobileMenu();
  setupRevealAnimations();
});
