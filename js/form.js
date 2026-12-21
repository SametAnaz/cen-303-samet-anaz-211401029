// Samet Anaz — iletişim formu doğrulaması.
// Form "novalidate" ile tarayıcının kendi balonlarını kapatır; doğrulamayı bu dosya yapar.
// Hata ve başarı mesajları textContent ile yazılır; kullanıcı girdisi asla innerHTML'e verilmez.

const contactForm = document.getElementById("iletisim-formu");
const feedbackElement = document.getElementById("form-geri-bildirim");

/* ---------- Alan kuralları ---------- */

// Harf (Türkçe karakterler dahil), boşluk, kesme işareti, nokta ve tire.
const NAME_PATTERN = /^[\p{L}\s'.-]+$/u;
// Basit ve yeterli bir e-posta kontrolü: ad@alan.uzanti
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_SUBJECTS = ["proje", "is-birligi", "diger"];

// Her fonksiyon alanın değerini alır; hata varsa mesajı, yoksa boş metni döndürür.
const fieldValidators = {
  ad(value) {
    const name = value.trim();
    if (name === "") return "Ad soyad alanı boş bırakılamaz.";
    if (name.length < 3) return "Ad soyad en az 3 karakter olmalıdır.";
    if (name.length > 60) return "Ad soyad en fazla 60 karakter olabilir.";
    if (!NAME_PATTERN.test(name)) return "Ad soyad yalnızca harf ve boşluk içermelidir.";
    return "";
  },
  eposta(value) {
    const email = value.trim();
    if (email === "") return "E-posta alanı boş bırakılamaz.";
    if (!EMAIL_PATTERN.test(email)) return "Geçerli bir e-posta adresi girin (ör. ad@ornek.com).";
    return "";
  },
  konu(value) {
    if (!ALLOWED_SUBJECTS.includes(value)) return "Lütfen bir konu seçin.";
    return "";
  },
  mesaj(value) {
    const message = value.trim();
    if (message === "") return "Mesaj alanı boş bırakılamaz.";
    if (message.length < 10) return `Mesaj en az 10 karakter olmalıdır (şu an ${message.length}).`;
    if (message.length > 1000) return "Mesaj en fazla 1000 karakter olabilir.";
    return "";
  },
};

/* ---------- Hata gösterimi ---------- */

// Hata mesajını alanın hemen altındaki <p class="field-error"> öğesine yazar.
function showFieldError(field, message) {
  const errorElement = document.getElementById(`${field.id}-hata`);
  const fieldWrapper = field.closest(".form-field");

  errorElement.textContent = message;
  fieldWrapper.classList.toggle("is-invalid", message !== "");
  field.setAttribute("aria-invalid", String(message !== ""));
}

function validateField(field) {
  const errorMessage = fieldValidators[field.name](field.value);
  showFieldError(field, errorMessage);
  return errorMessage === "";
}

function setFeedback(message, isSuccess) {
  feedbackElement.textContent = message;
  feedbackElement.classList.toggle("is-success", isSuccess);
}

/* ---------- Olaylar ---------- */

function setupContactForm() {
  const fields = [...contactForm.elements].filter((element) => element.name in fieldValidators);

  // Gönderim: sayfa yenilenmesini engelle, tüm alanları doğrula.
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const invalidFields = fields.filter((field) => !validateField(field));

    if (invalidFields.length > 0) {
      setFeedback(`Lütfen işaretli ${invalidFields.length} alanı düzeltin.`, false);
      invalidFields[0].focus();
      return;
    }

    const senderName = contactForm.elements.ad.value.trim();
    setFeedback(
      `Teşekkürler ${senderName}, mesajın başarıyla doğrulandı. ` +
        "Bu site statik olduğu için mesaj bir sunucuya iletilmez; acil konular için e-posta adresimi kullanabilirsin.",
      true
    );
    contactForm.reset();
    fields.forEach((field) => showFieldError(field, ""));
  });

  // Yazarken: alan daha önce hatalı işaretlendiyse anında yeniden kontrol edilir,
  // böylece kullanıcı düzelttiği anda hata mesajı kaybolur.
  contactForm.addEventListener("input", (event) => {
    const field = event.target;
    if (!(field.name in fieldValidators)) return;

    if (field.closest(".form-field").classList.contains("is-invalid")) {
      validateField(field);
    }
    // Yeni bir düzenleme başladığında eski başarı/uyarı mesajı kaldırılır.
    setFeedback("", false);
  });

  // Alandan çıkınca (blur): dolu bir alan hemen kontrol edilir; boş alana dokunup geçmek hata göstermez.
  fields.forEach((field) => {
    field.addEventListener("blur", () => {
      if (field.value.trim() !== "") validateField(field);
    });
  });
}

if (contactForm) setupContactForm();
