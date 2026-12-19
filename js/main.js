// Samet Anaz — CEN303 final projesi ortak JavaScript dosyası
// Bu dosya <head> içinde ertelenmeden (defer olmadan) yüklenir; böylece tema sınıfı
// sayfa çizilmeden önce eklenir. DOM'a bağlı işler DOMContentLoaded olayını bekler.

const rootElement = document.documentElement;

// CSS'in JavaScript'e bağlı kuralları (mobil menünün katlanması gibi) .js sınıfına bakar.
rootElement.classList.add("js");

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

document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
});
