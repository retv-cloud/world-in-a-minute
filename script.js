
const countryGrid = document.getElementById("countryGrid");
const countrySearch = document.getElementById("countrySearch");
const continentFilters = document.getElementById("continentFilters");
const resultsCount = document.getElementById("resultsCount");
const loadMoreButton = document.getElementById("loadMore");
const dailyCountry = document.getElementById("dailyCountry");
const startQuizButton = document.getElementById("startQuiz");
const quizArea = document.getElementById("quizArea");
const countryCount = document.getElementById("countryCount");

let allCountries = [];
let filteredCountries = [];
let activeRegion = "all";
let visibleCount = 12;
,subregion,languages,currencies,population,area,continents";
const countryAPI =
  "https://restcountries.conventus.de/v3.1/all?fields=name,translations,cca2,flags,capital,region,subregion,languages,currencies,population,area,continents";
function getArabicName(country) {
  return (
    country.translations?.ara?.common ||
    country.name?.common ||
    "اسم غير متاح"
  );
}

function formatNumber(number) {
  return new Intl.NumberFormat("ar-EG").format(number || 0);
}

function getRegionName(region) {
  const names = {
    Africa: "أفريقيا",
    Asia: "آسيا",
    Europe: "أوروبا",
    Americas: "الأمريكتان",
    Oceania: "أوقيانوسيا"
  };

  return names[region] || region || "غير محدد";
}

function getCurrencyNames(country) {
  const currencies = Object.values(country.currencies || {});
  return currencies.map(item => item.name).filter(Boolean).join("، ") || "غير متاح";
}

function getLanguageNames(country) {
  return Object.values(country.languages || {}).join("، ") || "غير متاح";
}

function createCountryCard(country) {
  const card = document.createElement("article");
  card.className = "country-card";

  const flag = document.createElement("img");
  flag.className = "country-flag";
  flag.src = country.flags?.png || country.flags?.svg || "";
  flag.alt = "علم " + getArabicName(country);
  flag.loading = "lazy";

  const info = document.createElement("div");
  info.className = "country-info";

  const title = document.createElement("h3");
  title.textContent = getArabicName(country);

  const capital = document.createElement("p");
  capital.textContent =
    "العاصمة: " + (country.capital?.[0] || "غير محددة");

  const region = document.createElement("p");
  region.textContent = "القارة: " + getRegionName(country.region);

  const details = document.createElement("button");
  details.className = "country-details";
  details.type = "button";
  details.textContent = "اكتشف التفاصيل";

  details.addEventListener("click", () => showCountryDetails(country));

  info.append(title, capital, region, details);
  card.append(flag, info);

  return card;
}

function showCountryDetails(country) {
  closeCountryModal();

  const modal = document.createElement("div");
  modal.className = "country-modal";
  modal.id = "countryModal";

  const content = document.createElement("div");
  content.className = "modal-content";

  const close = document.createElement("button");
  close.className = "modal-close";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "إغلاق");

  close.addEventListener("click", closeCountryModal);

  const title = document.createElement("h2");
  title.textContent = getArabicName(country);

  const flag = document.createElement("img");
  flag.src = country.flags?.png || country.flags?.svg || "";
  flag.alt = "علم " + getArabicName(country);

  const facts = [
    ["الاسم بالإنجليزية", country.name?.common || "غير متاح"],
    ["العاصمة", country.capital?.join("، ") || "غير محددة"],
    ["القارة", getRegionName(country.region)],
    ["المنطقة", country.subregion || "غير متاحة"],
    ["عدد السكان", formatNumber(country.population)],
    ["المساحة", formatNumber(country.area) + " كم²"],
    ["اللغات", getLanguageNames(country)],
    ["العملة", getCurrencyNames(country)]
  ];

  content.append(close, title, flag);

  facts.forEach(([label, value]) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = label + ": " + value;
    content.appendChild(paragraph);
  });

  modal.appendChild(content);
  document.body.appendChild(modal);

  modal.addEventListener("click", event => {
    if (event.target === modal) closeCountryModal();
  });
}

function closeCountryModal() {
  document.getElementById("countryModal")?.remove();
}

function renderCountries() {
  countryGrid.innerHTML = "";

  const visibleCountries = filteredCountries.slice(0, visibleCount);

  if (visibleCountries.length === 0) {
    countryGrid.innerHTML =
      '<div class="empty-message">لم نعثر على دولة بهذا الاسم. جربي البحث مرة أخرى.</div>';
  } else {
    const fragment = document.createDocumentFragment();

    visibleCountries.forEach(country => {
      fragment.appendChild(createCountryCard(country));
    });

    countryGrid.appendChild(fragment);
  }

  resultsCount.textContent =
    "عدد النتائج: " + formatNumber(filteredCountries.length);

  loadMoreButton.hidden = visibleCount >= filteredCountries.length;
}

function applyFilters() {
  const searchText = countrySearch.value.trim().toLowerCase();

  filteredCountries = allCountries.filter(country => {
    const arabicName = getArabicName(country).toLowerCase();
    const englishName = (country.name?.common || "").toLowerCase();

    const matchesSearch =
      arabicName.includes(searchText) ||
      englishName.includes(searchText);

    const matchesRegion =
      activeRegion === "all" || country.region === activeRegion;

    return matchesSearch && matchesRegion;
  });

  visibleCount = 12;
  renderCountries();
}

function chooseDailyCountry() {
  if (!allCountries.length) return;

  const today = new Date();
  const dayNumber = Math.floor(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) /
    86400000
  );

  const index = dayNumber % allCountries.length;
  const country = allCountries[index];

  dailyCountry.textContent =
    getArabicName(country) +
    " — عاصمتها " +
    (country.capital?.[0] || "غير محددة") +
    ". تقع في " +
    getRegionName(country.region) +
    ". اكتشفي المزيد عنها من قسم الدول!";
}

async function loadCountries() {
  countryGrid.innerHTML =
    '<div class="loading-message">جاري تحميل دول العالم... 🌍</div>';

  try {
    const response = await fetch(countryAPI);

    if (!response.ok) {
      throw new Error("تعذر تحميل بيانات الدول");
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("بيانات الدول غير متاحة");
    }

    allCountries = data
      .filter(country => country.name?.common && country.region)
      .sort((a, b) =>
        getArabicName(a).localeCompare(getArabicName(b), "ar")
      );

    countryCount.textContent =
      formatNumber(allCountries.length) + "+";

    chooseDailyCountry();
    applyFilters();

  } catch (error) {
    console.error(error);

    countryGrid.innerHTML =
      '<div class="empty-message">تعذر تحميل الدول حاليًا. تأكدي من اتصال الإنترنت ثم أعيدي تحميل الصفحة.</div>';

    resultsCount.textContent = "تعذر تحميل البيانات";
    dailyCountry.textContent = "دولة اليوم غير متاحة حاليًا.";
  }
}

countrySearch.addEventListener("input", applyFilters);

continentFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-region]");

  if (!button) return;

  activeRegion = button.dataset.region;

  document.querySelectorAll(".filter-button").forEach(item => {
    item.classList.remove("active");
  });

  button.classList.add("active");
  applyFilters();
});

loadMoreButton.addEventListener("click", () => {
  visibleCount += 12;
  renderCountries();
});

const quizQuestions = [
  {
    question: "ما عاصمة اليابان؟",
    options: ["بكين", "طوكيو", "سيول", "بانكوك"],
    answer: "طوكيو"
  },
  {
    question: "في أي قارة تقع مصر؟",
    options: ["أوروبا", "آسيا", "أفريقيا", "أوقيانوسيا"],
    answer: "أفريقيا"
  },
  {
    question: "ما عاصمة فرنسا؟",
    options: ["روما", "مدريد", "باريس", "لندن"],
    answer: "باريس"
  },
  {
    question: "ما أكبر محيط في العالم؟",
    options: [
      "المحيط الهندي",
      "المحيط الهادئ",
      "المحيط الأطلسي",
      "المحيط المتجمد الشمالي"
    ],
    answer: "المحيط الهادئ"
  },
  {
    question: "في أي قارة تقع البرازيل؟",
    options: ["أفريقيا", "أوروبا", "أمريكا الجنوبية", "آسيا"],
    answer: "أمريكا الجنوبية"
  },
  {
    question: "ما عاصمة المملكة العربية السعودية؟",
    options: ["جدة", "الرياض", "مكة", "الدمام"],
    answer: "الرياض"
  },
  {
    question: "ما الدولة المشهورة بالأهرامات؟",
    options: ["مصر", "اليونان", "الهند", "إيطاليا"],
    answer: "مصر"
  }
];

let quizIndex = 0;
let quizScore = 0;
let quizQuestionsOrder = [];

function startQuiz() {
  quizIndex = 0;
  quizScore = 0;

  quizQuestionsOrder = [...quizQuestions]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);

  startQuizButton.hidden = true;
  showQuizQuestion();
}

function showQuizQuestion() {
  if (quizIndex >= quizQuestionsOrder.length) {
    quizArea.innerHTML = `
      <h3>انتهى التحدي! 🏆</h3>
      <p class="quiz-feedback">
        نتيجتك: ${quizScore} من ${quizQuestionsOrder.length}
      </p>
      <button class="primary-button" id="retryQuiz" type="button">
        أعد الاختبار
      </button>
    `;

    document.getElementById("retryQuiz").addEventListener("click", () => {
      startQuiz();
    });

    startQuizButton.hidden = false;
    return;
  }

  const question = quizQuestionsOrder[quizIndex];

  quizArea.innerHTML = "";

  const progress = document.createElement("p");
  progress.textContent =
    "السؤال " + (quizIndex + 1) + " من " + quizQuestionsOrder.length;

  const title = document.createElement("h3");
  title.className = "quiz-question";
  title.textContent = question.question;

  const optionsBox = document.createElement("div");
  optionsBox.className = "quiz-options";

  const feedback = document.createElement("p");
  feedback.className = "quiz-feedback";

  question.options.forEach(option => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    button.textContent = option;

    button.addEventListener("click", () => {
      optionsBox.querySelectorAll("button").forEach(item => {
        item.disabled = true;

        if (item.textContent === question.answer) {
          item.classList.add("correct");
        }
      });

      if (option === question.answer) {
        quizScore++;
        feedback.textContent = "إجابة صحيحة! أحسنتِ 🌟";
      } else {
        button.classList.add("wrong");
        feedback.textContent =
          "الإجابة الصحيحة هي: " + question.answer;
      }

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "primary-button";
      nextButton.textContent =
        quizIndex === quizQuestionsOrder.length - 1
          ? "عرض النتيجة"
          : "السؤال التالي";

      nextButton.addEventListener("click", () => {
        quizIndex++;
        showQuizQuestion();
      });

      quizArea.appendChild(nextButton);
    });

    optionsBox.appendChild(button);
  });

  quizArea.append(progress, title, optionsBox, feedback);
}

startQuizButton.addEventListener("click", startQuiz);

loadCountries();
    
