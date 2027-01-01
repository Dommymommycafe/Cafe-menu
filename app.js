(() => {
  const app = document.getElementById("app");
  const state = window.CafeState;
  const data = window.CAFE_DATA;
  const repository = "Dommymommycafe/Cafe-menu";
  const branch = "main";
  const secretPassword = "MOMMYY";
  const passwordClues = [
    {prompt: "What do you call someone who fixes cars?", answer: "MECHANIC", selected: 0},
    {prompt: "What is a person who treats sick people called?", answer: "DOCTOR", selected: 4},
    {prompt: "What do you use to take pictures?", answer: "CAMERA", selected: 2},
    {prompt: "What do you call someone who delivers letters?", answer: "POSTMAN", selected: 4},
    {prompt: "What colour is a lemon?", answer: "YELLOW", selected: 0},
    {prompt: "What is another word for happiness?", answer: "JOY", selected: 2}
  ];
  let page = "welcome";
  let payoutReturnPage = "menu";
  let wordleReturnPage = "menu";
  let modelRequest = 0;
  let modelTreeRequest;
  let modelCarouselModels = [];
  let modelCarouselIndex = 0;
  let modelSwipeStartX = null;
  let wordleMessage = "";
  let wordleCluesChecked = false;
  let passwordAttempt = "";
  let secretMenuMessage = "";

  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
  const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const progressPage = {
    welcome: "welcome",
    mood: "mood",
    model: "model",
    models: "model",
    path: "path",
    fightType: "details",
    location: "details",
    fightComplete: "details",
    collection: "details",
    menu: "details",
    payoutPrompt: "details",
    wordle: "details",
    secret: "details",
    checkout: "summary",
    done: "summary"
  };
  const setProgress = () => document.querySelectorAll(".step").forEach(step => {
    step.classList.toggle("active", step.dataset.step === progressPage[page]);
  });
  const heading = (tag, title, subtitle) => `
    <div class="panel-heading">
      <span class="tag">${esc(tag)}</span>
      <h2>${esc(title)}</h2>
      <p>${esc(subtitle)}</p>
    </div>`;
  const button = (label, action, secondary = false, disabled = false) =>
    `<button class="btn ${secondary ? "secondary" : ""}" data-action="${action}" ${disabled ? "disabled" : ""}>${esc(label)}</button>`;
  const actions = (...buttons) => `<div class="actions">${buttons.join("")}</div>`;
  const cards = (options, selected, field) => `
    <div class="grid option-grid">
      ${options.map(option => {
        const value = typeof option === "string" ? option : option[0];
        const description = typeof option === "string" ? "" : option[1];
        return `<button class="choice ${selected === value ? "selected" : ""}" data-select="${field}" data-value="${esc(value)}" aria-pressed="${selected === value}">
          <span class="tick">${selected === value ? "✓" : ""}</span>
          <strong>${esc(value)}</strong>
          ${description ? `<span>${esc(description)}</span>` : ""}
        </button>`;
      }).join("")}
    </div>`;

  function render() {
    setProgress();
    const current = state.get();

    if (page === "welcome") {
      app.innerHTML = `${heading("YOUR VISIT BEGINS HERE", "First, what should we call you?", "Add a name to personalise your visit.")}
        <div class="field">
          <label for="guestName">Your name</label>
          <input id="guestName" maxlength="28" placeholder="Enter your name" value="${esc(current.name)}" autocomplete="given-name">
        </div>
        ${actions(button("CONTINUE", "toMood", false, !current.name.trim()))}`;
      document.getElementById("guestName").addEventListener("input", event => {
        state.set("name", event.target.value);
        app.querySelector('[data-action="toMood"]').disabled = !event.target.value.trim();
      });
    } else if (page === "mood") {
      app.innerHTML = `${heading("SET THE TONE", "Choose a mood", "Pick the mood for your visit.")}
        ${cards(data.moods, current.mood, "mood")}
        ${actions(button("BACK", "backWelcome", true))}`;
    } else if (page === "model") {
      app.innerHTML = `${heading("YOUR MODEL", "Choose a model category", "Select the category you'd like to see.")}
        ${cards(data.modelCategories, current.modelCategory, "modelCategory")}
        ${actions(button("BACK", "backMood", true))}`;
    } else if (page === "models") {
      renderModels(current);
      return;
    } else if (page === "path") {
      app.innerHTML = `${heading("WHAT WOULD YOU LIKE TO DO?", "Fight or serve?", "Choose how you'd like to continue.")}
        <div class="grid option-grid">
          <button class="choice path-choice" data-action="chooseFight"><strong>Fight</strong><span>Choose a fight style and location.</span></button>
          <button class="choice path-choice" data-action="chooseServe"><strong>Serve</strong><span>Browse the café menu.</span></button>
        </div>
        ${actions(button("BACK", "backModels", true))}`;
    } else if (page === "fightType") {
      app.innerHTML = `${heading("CHOOSE YOUR FIGHT", "What kind of fight?", "Select a fight style.")}
        ${cards(data.fightTypes, current.fightType, "fightType")}
        ${actions(button("BACK", "backPath", true))}`;
    } else if (page === "location") {
      app.innerHTML = `${heading("PICK A LOCATION", "Where should it take place?", "Choose a location for your fight.")}
        ${cards(data.locations, current.location, "location")}
        ${actions(button("BACK", "backFightType", true))}`;
    } else if (page === "fightComplete") {
      app.innerHTML = `${heading("YOUR FIGHT", "Ready for payout?", "Review your choices or go back to change the location.")}
        <div class="summary">
          <div class="summary-row"><span>Model</span><strong>${esc(current.modelName)}</strong></div>
          <div class="summary-row"><span>Fight type</span><strong>${esc(current.fightType)}</strong></div>
          <div class="summary-row"><span>Location</span><strong>${esc(current.location)}</strong></div>
        </div>
        ${actions(button("BACK", "backLocation", true), button("PAYOUT", "openPayout"))}`;
    } else if (page === "collection") {
      app.innerHTML = `${heading("A WORLD OF LITTLE FAVOURITES", "Choose a collection", "Pick the section you'd like to explore.")}
        <div class="grid">
          ${data.collections.map(([name, description]) => `<button class="choice ${current.collection === name ? "selected" : ""}" data-collection="${esc(name)}">
            <span class="tick">${current.collection === name ? "✓" : ""}</span>
            <strong>${esc(name)}</strong>
            <span>${esc(description)}</span>
          </button>`).join("")}
        </div>
        ${actions(button("BACK", "backPath", true), button("CONTINUE", "toMenu", false, !current.collection))}`;
    } else if (page === "menu") {
      const items = data.menu.filter(([, group]) => group === current.collection);
      app.innerHTML = `${heading(current.collection.toUpperCase(), `Make it yours, ${current.name}`, "Choose as many items as you like.")}
        <div class="menu-list">
          ${items.map(([name]) => {
            const id = data.menu.findIndex(item => item[0] === name);
            return `<div class="menu-item">
              <input type="checkbox" id="item-${id}" data-item="${esc(name)}" ${current.items.includes(name) ? "checked" : ""}>
              <label for="item-${id}">${esc(name)}<small>${esc(current.collection)}</small></label>
            </div>`;
          }).join("")}
        </div>
        ${actions(button("BACK", "backCollection", true), button("SECRET MENU", "openSecret", true), button("PAYOUT", "openPayout"))}`;
    } else if (page === "payoutPrompt") {
      app.innerHTML = `<div class="modal-backdrop">
        <section class="modal" role="dialog" aria-modal="true" aria-labelledby="payoutTitle">
          <span class="tag">YOUR VISIT</span>
          <h2 id="payoutTitle">What would you like to do?</h2>
          <p>Continue to payout or keep shopping through the secret menu?</p>
          <div class="modal-actions">
            ${button("CONTINUE TO PAYOUT", "continuePayout")}
            ${button("SECRET MENU", "secretFromPayout", true)}
            ${button("BACK", "closePayout", true)}
          </div>
        </section>
      </div>`;
    } else if (page === "wordle") {
      const answers = current.wordleAnswers || [];
      const cluesSolved = current.wordleCluesSolved;
      app.innerHTML = `${heading("THE SECRET PASSWORD", "Solve the clues", "Fill in each answer. The pink letters spell the password.")}
        <div class="wordle-layout">
          <div class="wordle-board" role="group" aria-label="Clue answer letters">
            ${passwordClues.map((clue, index) => passwordClueRow(index, clue, answers[index] || "", cluesSolved)).join("")}
          </div>
          <aside class="wordle-clues" aria-label="Password clues">
            <h3>CLUES</h3>
            <ol>${passwordClues.map(clue => `<li>${esc(clue.prompt)}</li>`).join("")}</ol>
          </aside>
        </div>
        <p class="wordle-message ${wordleMessage ? "error" : ""}" id="wordleMessage" role="status">${esc(wordleMessage || (cluesSolved ? "Enter the six pink letters below to open the secret menu." : "Solve all six clues to reveal the password."))}</p>
        ${cluesSolved ? `
          <div class="wordle-gate">
            <p class="password-reveal">Your secret word: <strong>${secretPassword}</strong></p>
            <div class="field wordle-field">
              <label for="secretPasswordInput">Enter the secret password</label>
              <input id="secretPasswordInput" maxlength="6" value="${esc(passwordAttempt)}" autocomplete="off" autocapitalize="characters" aria-describedby="wordleMessage">
            </div>
            ${actions(button("UNLOCK SECRET MENU", "submitPassword", false, passwordAttempt.length !== 6))}
          </div>` : actions(button("CHECK MY CLUES", "checkClues"))}
        ${actions(button("BACK", "backFromWordle", true))}`;
    } else if (page === "secret") {
      app.innerHTML = `${heading("A LITTLE EXTRA", "The secret menu", "Choose up to three items.")}
        <p class="selection-count">${current.secretItems.length} of 3 selected</p>
        <div class="grid secret-grid">
          ${["test1", "test2", "test3"].map(name => `
            <button class="choice ${current.secretItems.includes(name) ? "selected" : ""}" data-secret-item="${name}" aria-pressed="${current.secretItems.includes(name)}">
              <span class="tick">${current.secretItems.includes(name) ? "✓" : ""}</span><strong>${name}</strong>
            </button>`).join("")}
        </div>
        <p class="wordle-message" id="secretMessage" role="status">${esc(secretMenuMessage)}</p>
        ${actions(button("BACK", "backFromSecret", true), button("PAYOUT", "openPayout"))}`;
    } else if (page === "checkout") {
      const rows = [
        ["Guest", current.name],
        ["Mood", current.mood],
        ["Model category", current.modelCategory],
        ["Model", current.modelName],
        ["Visit", current.path === "fight" ? "Fight" : "Serve"]
      ];
      if (current.path === "fight") {
        rows.push(["Fight type", current.fightType], ["Location", current.location]);
      } else {
        rows.push(
          ["Collection", current.collection],
          ["Café choices", current.items.length ? current.items.join(", ") : "No café items selected"]
        );
      }
      if (current.secretItems.length) rows.push(["Secret menu", current.secretItems.join(", ")]);
      const summaryRows = rows.map(([label, value]) => `
        <div class="summary-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("");
      const payment = current.path === "serve" ? `
        <div class="payment-prompt">Choose a payment preference</div>
        <div class="payment">${["At the counter", "Cash", "Card"].map(method => `
          <label><input type="radio" name="payment" value="${method}" ${current.payment === method ? "checked" : ""}>${method}</label>`).join("")}</div>` : "";
      app.innerHTML = `${heading("PAYOUT", `Looking good, ${current.name}!`, "Review your visit before finishing.")}
        <div class="summary">${summaryRows}${payment}
          <p class="fineprint">Demo only. No payment is taken or processed.</p>
        </div>
        ${actions(button("BACK", "backFromCheckout", true), button("CONFIRM PAYOUT", "finish"))}`;
    } else if (page === "done") {
      app.innerHTML = `${heading("THANK YOU FOR VISITING", `See you soon, ${current.name}!`, "Your visit has been saved on this device.")}
        <div class="notice"><strong>Have a lovely day.</strong>Your selections remain saved here until you start a new visit.</div>
        ${actions(button("START A NEW VISIT", "restart"))}`;
    }
  }

  function passwordClueRow(index, clue, value, solved) {
    const answer = String(value).toUpperCase();
    const incorrect = wordleCluesChecked && !solved && answer !== clue.answer;
    const tiles = Array.from({length: 8}, (_, letterIndex) => {
      if (letterIndex >= clue.answer.length) return '<span class="wordle-tile blocked" aria-hidden="true">×</span>';
      return `<input class="wordle-tile ${letterIndex === clue.selected ? "password-letter" : ""}" data-clue-row="${index}" data-clue-letter maxlength="1" value="${esc(answer[letterIndex] || "")}" aria-label="Clue ${index + 1}, letter ${letterIndex + 1}" ${solved ? "readonly" : ""} autocomplete="off" autocapitalize="characters">`;
    }).join("");
    return `<div class="wordle-row ${incorrect ? "incorrect" : ""}" data-clue-answer="${index}">
      <span class="wordle-number" aria-hidden="true">${index + 1}</span><div class="wordle-tiles">${tiles}</div>
    </div>`;
  }

  async function githubModelTree() {
    if (!modelTreeRequest) {
      modelTreeRequest = fetch(`https://api.github.com/repos/${repository}/git/trees/${branch}?recursive=1`)
        .then(async response => {
          if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
          const result = await response.json();
          if (result.truncated) throw new Error("The repository file list was incomplete.");
          return result.tree;
        })
        .catch(error => {
          modelTreeRequest = undefined;
          throw error;
        });
    }
    return modelTreeRequest;
  }

  function rawImageUrl(path) {
    const encodedPath = path.split("/").map(encodeURIComponent).join("/");
    return `https://raw.githubusercontent.com/${repository}/${branch}/${encodedPath}`;
  }

  function modelCarouselMarkup() {
    const positions = [
      {offset: -1, className: "model-card-side model-card-left"},
      {offset: 0, className: "model-card-center"},
      {offset: 1, className: "model-card-side model-card-right"}
    ];
    return positions.map(({offset, className}) => {
      const index = (modelCarouselIndex + offset + modelCarouselModels.length) % modelCarouselModels.length;
      const model = modelCarouselModels[index];
      const selected = offset === 0;
      return `<button type="button" class="model-card ${className}" data-model-index="${index}" aria-label="${selected ? `Selected: ${esc(model.name)}` : `Show ${esc(model.name)}`}" aria-pressed="${selected}">
        <span class="model-image">${model.image ? `<img src="${esc(model.image)}" alt="${esc(model.name)}" loading="lazy">` : `<span class="model-placeholder" aria-hidden="true">♡</span>`}</span>
        <strong>${esc(model.name)}</strong>
      </button>`;
    }).join("");
  }

  function updateModelCarousel() {
    const carousel = app.querySelector("#modelCarousel");
    const selectedModel = app.querySelector("#selectedModelName");
    if (!carousel || !selectedModel) return;
    carousel.innerHTML = modelCarouselMarkup();
    selectedModel.textContent = modelCarouselModels[modelCarouselIndex].name;
    app.querySelector("#modelPosition").textContent = `${modelCarouselIndex + 1} of ${modelCarouselModels.length}`;
  }

  async function renderModels(current) {
    const requestId = ++modelRequest;
    const categoryPath = `assets/${slug(current.modelCategory)}/`;
    app.innerHTML = `${heading("YOUR MODEL", `Choose your ${current.modelCategory} model`, "Swipe through the models and continue with the one in front.")}
      <p class="loading-message" role="status">Loading models…</p>
      ${actions(button("BACK", "backCategory", true))}`;
    try {
      const tree = await githubModelTree();
      const modelFolders = tree
        .filter(entry => entry.type === "tree" && entry.path.startsWith(categoryPath) && !entry.path.slice(categoryPath.length).includes("/"))
        .sort((a, b) => a.path.localeCompare(b.path, undefined, {numeric: true}))
        .slice(0, 3);
      if (modelFolders.length !== 3) throw new Error(`Expected three model folders in ${categoryPath.slice(0, -1)}.`);
      const models = modelFolders.map(folder => {
        const name = folder.path.slice(categoryPath.length);
        const modelImages = tree.filter(file =>
          file.type === "blob" &&
          file.path.startsWith(`${folder.path}/`) &&
          !file.path.slice(folder.path.length + 1).includes("/") &&
          /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(file.path)
        ).sort((a, b) => a.path.localeCompare(b.path));
        const image = modelImages.find(file => /^pic1\./i.test(file.path.slice(folder.path.length + 1))) || modelImages[0];
        return {name, image: image ? rawImageUrl(image.path) : ""};
      });
      if (requestId !== modelRequest || page !== "models") return;
      modelCarouselModels = models;
      const savedModelIndex = models.findIndex(model => model.name === current.modelName);
      modelCarouselIndex = savedModelIndex < 0 ? 0 : savedModelIndex;
      app.innerHTML = `${heading("YOUR MODEL", `Choose your ${current.modelCategory} model`, "Swipe through the models and continue with the one in front.")}
        <div class="model-carousel-controls">
          <button type="button" class="carousel-arrow" data-model-step="-1" aria-label="Previous model">‹</button>
          <span id="modelPosition" aria-live="polite"></span>
          <button type="button" class="carousel-arrow" data-model-step="1" aria-label="Next model">›</button>
        </div>
        <div class="model-carousel" id="modelCarousel" aria-label="Swipe to browse models">${modelCarouselMarkup()}</div>
        <p class="model-selection">Selected: <strong id="selectedModelName"></strong></p>
        ${actions(button("BACK", "backCategory", true), button("CONTINUE", "continueModel"))}`;
      updateModelCarousel();
    } catch (error) {
      if (requestId !== modelRequest || page !== "models") return;
      app.innerHTML = `${heading("YOUR MODEL", `Choose your ${current.modelCategory} model`, "Models could not be loaded.")}
        <p class="load-error" role="alert">${esc(error.message)} Check your connection and try again.</p>
        ${actions(button("RETRY", "retryModels"), button("BACK", "backCategory", true))}`;
    }
  }

  function openPayout() {
    payoutReturnPage = page;
    page = "payoutPrompt";
    render();
  }

  function openSecret(returnPage) {
    wordleReturnPage = returnPage;
    wordleMessage = "";
    wordleCluesChecked = false;
    passwordAttempt = "";
    page = state.get().secretCodeVerified ? "secret" : "wordle";
    render();
  }

  app.addEventListener("click", event => {
    const selector = event.target.closest("[data-select]");
    if (selector) {
      state.set(selector.dataset.select, selector.dataset.value);
      if (selector.dataset.select === "mood") {
        state.set("modelCategory", "");
        state.set("modelName", "");
        page = "model";
      } else if (selector.dataset.select === "modelCategory") {
        state.set("modelName", "");
        page = "models";
        render();
        return;
      } else if (selector.dataset.select === "fightType") {
        page = "location";
      } else if (selector.dataset.select === "location") {
        page = "fightComplete";
      }
      render();
      return;
    }

    const modelCard = event.target.closest("[data-model-index]");
    if (modelCard) {
      modelCarouselIndex = Number(modelCard.dataset.modelIndex);
      updateModelCarousel();
      return;
    }

    const modelStep = event.target.closest("[data-model-step]");
    if (modelStep) {
      modelCarouselIndex = (modelCarouselIndex + Number(modelStep.dataset.modelStep) + modelCarouselModels.length) % modelCarouselModels.length;
      updateModelCarousel();
      return;
    }

    const secretItem = event.target.closest("[data-secret-item]");
    if (secretItem) {
      const name = secretItem.dataset.secretItem;
      const selected = state.get().secretItems;
      if (selected.includes(name)) {
        secretMenuMessage = "";
        state.set("secretItems", selected.filter(item => item !== name));
      } else if (selected.length < 3) {
        secretMenuMessage = "";
        state.set("secretItems", [...selected, name]);
      } else {
        secretMenuMessage = "You can choose up to three secret menu items.";
      }
      render();
      return;
    }

    const collection = event.target.closest("[data-collection]");
    if (collection) {
      state.set("collection", collection.dataset.collection);
      render();
      return;
    }

    const element = event.target.closest("[data-action]");
    if (!element || element.disabled) return;
    switch (element.dataset.action) {
      case "toMood": if (state.get().name.trim()) page = "mood"; break;
      case "backWelcome": page = "welcome"; break;
      case "backMood": page = "mood"; break;
      case "backCategory": page = "model"; break;
      case "backModels": page = "models"; break;
      case "retryModels": renderModels(state.get()); return;
      case "continueModel":
        state.set("modelName", modelCarouselModels[modelCarouselIndex].name);
        page = "path";
        break;
      case "chooseFight": state.set("path", "fight"); page = "fightType"; break;
      case "chooseServe": state.set("path", "serve"); page = "collection"; break;
      case "backPath": page = "path"; break;
      case "backFightType": page = "fightType"; break;
      case "backLocation": page = "location"; break;
      case "backCollection": page = "collection"; break;
      case "toMenu": if (state.get().collection) page = "menu"; break;
      case "openPayout": openPayout(); return;
      case "continuePayout": page = "checkout"; break;
      case "closePayout": page = payoutReturnPage; break;
      case "secretFromPayout": openSecret(payoutReturnPage); return;
      case "openSecret": openSecret(page); return;
      case "checkClues": {
        const answers = state.get().wordleAnswers || [];
        wordleCluesChecked = true;
        if (passwordClues.some((clue, index) => (answers[index] || "").length !== clue.answer.length)) {
          wordleMessage = "Fill in all six clue answers before checking.";
        } else if (passwordClues.some((clue, index) => answers[index] !== clue.answer)) {
          wordleMessage = "One or more answers needs another look. Try again!";
        } else {
          state.set("wordleCluesSolved", true);
          wordleMessage = "";
        }
        render();
        return;
      }
      case "submitPassword":
        if (passwordAttempt === secretPassword) {
          state.set("secretCodeVerified", true);
          wordleMessage = "";
          page = "secret";
        } else {
          wordleMessage = "That password doesn't match the pink letters yet.";
        }
        break;
      case "backFromWordle": page = wordleReturnPage; break;
      case "backFromSecret": page = wordleReturnPage; break;
      case "backFromCheckout": page = payoutReturnPage; break;
      case "finish": page = "done"; break;
      case "restart":
        state.reset();
        secretMenuMessage = "";
        wordleMessage = "";
        wordleCluesChecked = false;
        passwordAttempt = "";
        page = "welcome";
        break;
    }
    render();
  });

  app.addEventListener("pointerdown", event => {
    if (event.target.closest("#modelCarousel")) modelSwipeStartX = event.clientX;
  });

  app.addEventListener("pointerup", event => {
    if (modelSwipeStartX === null) return;
    const delta = event.clientX - modelSwipeStartX;
    modelSwipeStartX = null;
    if (Math.abs(delta) < 40 || !modelCarouselModels.length) return;
    modelCarouselIndex = (modelCarouselIndex + (delta < 0 ? 1 : -1) + modelCarouselModels.length) % modelCarouselModels.length;
    updateModelCarousel();
  });

  app.addEventListener("pointercancel", () => { modelSwipeStartX = null; });

  app.addEventListener("input", event => {
    if (event.target.matches("[data-clue-letter]")) {
      const input = event.target;
      input.value = input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
      const rowIndex = Number(input.dataset.clueRow);
      const row = app.querySelector(`[data-clue-answer="${rowIndex}"]`);
      const rowAnswer = [...row.querySelectorAll("[data-clue-letter]")].map(cell => cell.value).join("");
      const answers = [...state.get().wordleAnswers];
      answers[rowIndex] = rowAnswer;
      state.set("wordleAnswers", answers);
      row.classList.toggle("incorrect", wordleCluesChecked && rowAnswer !== passwordClues[rowIndex].answer);
      if (input.value) {
        const cells = [...row.querySelectorAll("[data-clue-letter]")];
        cells[cells.indexOf(input) + 1]?.focus();
      }
      return;
    }

    if (event.target.id === "secretPasswordInput") {
      passwordAttempt = event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6);
      event.target.value = passwordAttempt;
      app.querySelector('[data-action="submitPassword"]').disabled = passwordAttempt.length !== 6;
    }
  });

  app.addEventListener("keydown", event => {
    if (event.target.matches("[data-clue-letter]") && event.key === "Backspace" && !event.target.value) {
      const cells = [...event.target.closest("[data-clue-answer]").querySelectorAll("[data-clue-letter]")];
      cells[cells.indexOf(event.target) - 1]?.focus();
    }
    if (event.key === "Enter") {
      const action = event.target.id === "secretPasswordInput" ? "submitPassword" : "checkClues";
      app.querySelector(`[data-action="${action}"]`)?.click();
    }
  });

  app.addEventListener("change", event => {
    if (event.target.matches("[data-item]")) state.toggleItem(event.target.dataset.item);
    if (event.target.name === "payment") state.set("payment", event.target.value);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Start a fresh visit? This clears your current selections.")) {
      state.reset();
      wordleMessage = "";
      wordleCluesChecked = false;
      passwordAttempt = "";
      page = "welcome";
      render();
    }
  });

  render();
})();
