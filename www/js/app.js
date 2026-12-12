(function () {
  const books = window.LAW_BOOKS || [];
  let currentBook = null;
  let currentView = "home";
  let fontSize = Number(localStorage.getItem("fontSize")) || 16;
  let bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");

  const homeView = document.getElementById("homeView");
  const tocView = document.getElementById("tocView");
  const readerView = document.getElementById("readerView");
  const listResultView = document.getElementById("listResultView");

  const booksGrid = document.getElementById("booksGrid");
  const tocList = document.getElementById("tocList");
  const readerContent = document.getElementById("readerContent");
  const listResultTitle = document.getElementById("listResultTitle");
  const listResultContainer = document.getElementById("listResultContainer");

  const backBtn = document.getElementById("backBtn");
  const headerTitle = document.getElementById("headerTitle");
  const headerSub = document.getElementById("headerSub");
  const searchInput = document.getElementById("searchInput");

  document.documentElement.style.setProperty("--font-size", fontSize + "px");
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
  }

  function showView(view) {
    currentView = view;
    [homeView, tocView, readerView, listResultView].forEach((el) => el.classList.add("hidden"));
    backBtn.classList.toggle("hidden", view === "home");

    if (view === "home") {
      homeView.classList.remove("hidden");
      headerTitle.textContent = "আইনের সাতকাহন";
      headerSub.textContent = "বাংলাদেশের পূর্ণাঙ্গ আইন ও ড্রাফট সংকলন";
    } else if (view === "toc") {
      tocView.classList.remove("hidden");
    } else if (view === "reader") {
      readerView.classList.remove("hidden");
    } else if (view === "results") {
      listResultView.classList.remove("hidden");
    }
    window.scrollTo(0, 0);
  }

  function renderHome() {
    booksGrid.innerHTML = "";
    books.forEach((book, idx) => {
      const card = document.createElement("div");
      card.className = "book-card";
      card.innerHTML = `
        <span class="book-num">খণ্ড ${book.serial || idx + 1}</span>
        <h3>${book.title}</h3>
        <p>${book.subtitle || ""} (${book.sections.length}টি বিষয়)</p>
      `;
      card.onclick = () => openBook(book);
      booksGrid.appendChild(card);
    });
    showView("home");
  }

  function openBook(book) {
    currentBook = book;
    headerTitle.textContent = book.title;
    headerSub.textContent = book.subtitle || "সূচিপত্র";
    tocList.innerHTML = "";

    book.sections.forEach((sec) => {
      const item = document.createElement("div");
      item.className = "toc-item";
      item.innerHTML = `
        <h4>${sec.heading}</h4>
        <span>${sec.chapter || book.title}</span>
      `;
      item.onclick = () => openSection(book, sec);
      tocList.appendChild(item);
    });
    showView("toc");
  }

  function isBookmarked(bookId, secId) {
    return bookmarks.some((b) => b.bookId === bookId && b.secId === secId);
  }

  function toggleBookmark(bookId, secId) {
    if (isBookmarked(bookId, secId)) {
      bookmarks = bookmarks.filter((b) => !(b.bookId === bookId && b.secId === secId));
    } else {
      bookmarks.push({ bookId, secId });
    }
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
  }

  function openSection(book, sec) {
    currentBook = book;
    headerTitle.textContent = book.title;
    headerSub.textContent = sec.chapter || "";
    const saved = isBookmarked(book.id, sec.id);

    readerContent.innerHTML = `
      <div class="reader-top">
        <div>
          <h3>${sec.heading}</h3>
          <small style="color: var(--muted)">${sec.chapter || ""}</small>
        </div>
        <button id="saveSecBtn" class="btn-outline">${saved ? "🔖 সংরক্ষিত" : "🔖 সেভ করুন"}</button>
      </div>
      <div class="reader-body">${sec.body}</div>
      <div class="action-row">
        <button id="copySecBtn" class="btn-outline">📋 টেক্সট কপি করুন</button>
      </div>
    `;

    document.getElementById("saveSecBtn").onclick = function () {
      toggleBookmark(book.id, sec.id);
      this.textContent = isBookmarked(book.id, sec.id) ? "🔖 সংরক্ষিত" : "🔖 সেভ করুন";
    };

    document.getElementById("copySecBtn").onclick = function () {
      navigator.clipboard?.writeText(`${sec.heading}\n\n${sec.body}`);
      this.textContent = "✅ কপি হয়েছে";
      setTimeout(() => (this.textContent = "📋 টেক্সট কপি করুন"), 1500);
    };

    showView("reader");
  }

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      renderHome();
      return;
    }

    listResultTitle.textContent = `"${q}" এর অনুসন্ধান ফলাফল`;
    listResultContainer.innerHTML = "";
    let count = 0;

    books.forEach((book) => {
      book.sections.forEach((sec) => {
        if (
          sec.heading.toLowerCase().includes(q) ||
          sec.body.toLowerCase().includes(q)
        ) {
          count++;
          const div = document.createElement("div");
          div.className = "toc-item";
          div.innerHTML = `<h4>${sec.heading}</h4><span>${book.title}</span>`;
          div.onclick = () => openSection(book, sec);
          listResultContainer.appendChild(div);
        }
      });
    });

    if (count === 0) {
      listResultContainer.innerHTML = `<div class="toc-item">কোনো ফলাফল পাওয়া যায়নি।</div>`;
    }
    showView("results");
  });

  document.getElementById("bookmarkFilterBtn").onclick = () => {
    listResultTitle.textContent = "সংরক্ষিত ধারা ও ড্রাফট";
    listResultContainer.innerHTML = "";
    if (bookmarks.length === 0) {
      listResultContainer.innerHTML = `<div class="toc-item">এখনো কোনো কিছু সংরক্ষণ করা হয়নি।</div>`;
    } else {
      bookmarks.forEach((bm) => {
        const book = books.find((b) => b.id === bm.bookId);
        const sec = book?.sections.find((s) => s.id === bm.secId);
        if (book && sec) {
          const div = document.createElement("div");
          div.className = "toc-item";
          div.innerHTML = `<h4>${sec.heading}</h4><span>${book.title}</span>`;
          div.onclick = () => openSection(book, sec);
          listResultContainer.appendChild(div);
        }
      });
    }
    showView("results");
  };

  backBtn.onclick = () => {
    if (currentView === "reader" && currentBook) {
      openBook(currentBook);
    } else {
      searchInput.value = "";
      renderHome();
    }
  };

  document.getElementById("fontPlusBtn").onclick = () => {
    if (fontSize < 26) {
      fontSize += 2;
      localStorage.setItem("fontSize", fontSize);
      document.documentElement.style.setProperty("--font-size", fontSize + "px");
    }
  };

  document.getElementById("fontMinusBtn").onclick = () => {
    if (fontSize > 12) {
      fontSize -= 2;
      localStorage.setItem("fontSize", fontSize);
      document.documentElement.style.setProperty("--font-size", fontSize + "px");
    }
  };

  document.getElementById("themeToggleBtn").onclick = () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
  };

  renderHome();
})();
