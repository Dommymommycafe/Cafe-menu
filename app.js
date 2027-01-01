(() => {
  const app = document.getElementById("app");
  const state = window.CafeState;
  const data = window.CAFE_DATA;
  const repository = "Dommymommycafe/Cafe-menu";
  const branch = "main";
  const secretWord = "MODEL";
  let page = "welcome";
  let payoutReturnPage = "menu";
  let wordleReturnPage = "menu";
  let modelRequest = 0;
  let modelTreeRequest;
  let wordleMessage = "";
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
      const guesses = current.wordleGuesses || [];
      const solved = current.secretUnlocked;
      const finished = solved || guesses.length >= 6;
      app.innerHTML = `${heading("A LITTLE PUZZLE", "Unlock the secret menu", "Guess the five-letter password in six tries. Green is the right letter and place; gold is in the word, but in another place.")}
        <div class="wordle-board" aria-label="Your guesses">
          ${guesses.map(guess => wordleRow(guess)).join("")}
        </div>
        ${solved
          ? `<p class="wordle-message success">Password found: <strong>${secretWord}</strong>. The secret menu is unlocked!</p>`
          : finished
            ? `<p class="wordle-message">No tries left. The password was <strong>${secretWord}</strong>.</p>`
            : `<div class="field wordle-field">
                <label for="wordleGuess">Your 5-letter guess</label>
                <input id="wordleGuess" maxlength="5" minlength="5" pattern="[A-Za-z]{5}" autocomplete="off" autocapitalize="characters" aria-describedby="wordleMessage">
              </div>
              <p class="wordle-message" id="wordleMessage">${esc(wordleMessage || `${6 - guesses.length} guesses remaining.`)}</p>
              ${actions(button("SUBMIT GUESS", "submitGuess", false, true))}`}
        ${finished && !solved ? actions(button("TRY AGAIN", "resetWordle", true)) : ""}
        ${solved ? actions(button("OPEN SECRET MENU", "enterSecret")) : ""}
        ${actions(button("BACK", "backFromWordle", true))}`;
      const guessInput = document.getElementById("wordleGuess");
      if (guessInput) {
        guessInput.focus();
        guessInput.addEventListener("input", () => {
          guessInput.value = guessInput.value.replace(/[^a-z]/gi, "").toUpperCase().slice(0, 5);
          app.querySelector('[data-action="submitGuess"]').disabled = guessInput.value.length !== 5;
        });
      }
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

  function wordleRow(guess) {
    const letters = guess.split("");
    const marks = Array(5).fill("absent");
    const remaining = {};
    for (const letter of secretWord) remaining[letter] = (remaining[letter] || 0) + 1;
    letters.forEach((letter, index) => {
      if (letter === secretWord[index]) {
        marks[index] = "correct";
        remaining[letter]--;
      }
    });
    letters.forEach((letter, index) => {
      if (marks[index] === "correct") return;
      if (remaining[letter] > 0) {
        marks[index] = "present";
        remaining[letter]--;
      }
    });
    return `<div class="wordle-row">${letters.map((letter, index) =>
      `<span class="wordle-tile ${marks[index]}">${esc(letter)}</span>`).join("")}</div>`;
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

  async function renderModels(current) {
    const requestId = ++modelRequest;
    const categoryPath = `assets/${slug(current.modelCategory)}/`;
    app.innerHTML = `${heading("YOUR MODEL", `Choose your ${current.modelCategory} model`, "Pick one of the three models. Add a pic1 image to its folder to show it here.")}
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
        const image = tree.find(file =>
          file.type === "blob" &&
          file.path.startsWith(`${folder.path}/`) &&
          /^pic1\.[a-z0-9]+$/i.test(file.path.slice(folder.path.length + 1))
        );
        return {name, image: image ? rawImageUrl(image.path) : ""};
      });
      if (requestId !== modelRequest || page !== "models") return;
      app.innerHTML = `${heading("YOUR MODEL", `Choose your ${current.modelCategory} model`, "Pick one of the three models. Add a pic1 image to its folder to show it here.")}
        <div class="grid model-grid">
          ${models.map(model => `<button class="choice model-card ${current.modelName === model.name ? "selected" : ""}" data-model="${esc(model.name)}" aria-pressed="${current.modelName === model.name}">
            <span class="model-image">${model.image ? `<img src="${esc(model.image)}" alt="" loading="lazy">` : `<span class="model-placeholder" aria-hidden="true">♡</span>`}</span>
            <strong>${esc(model.name)}</strong>
          </button>`).join("")}
        </div>
        ${actions(button("BACK", "backCategory", true))}`;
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
    page = state.get().secretUnlocked ? "secret" : "wordle";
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

    const model = event.target.closest("[data-model]");
    if (model) {
      state.set("modelName", model.dataset.model);
      page = "path";
      render();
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
      case "submitGuess": {
        const input = document.getElementById("wordleGuess");
        const guess = input?.value.trim().toUpperCase() || "";
        if (!/^[A-Z]{5}$/.test(guess)) {
          wordleMessage = "Enter a five-letter word.";
          render();
          return;
        }
        const guesses = [...(state.get().wordleGuesses || []), guess];
        state.set("wordleGuesses", guesses);
        if (guess === secretWord) {
          state.set("secretUnlocked", true);
          wordleMessage = "";
        } else {
          wordleMessage = "";
        }
        render();
        return;
      }
      case "resetWordle":
        state.set("wordleGuesses", []);
        wordleMessage = "";
        break;
      case "enterSecret": page = "secret"; break;
      case "backFromWordle": page = wordleReturnPage; break;
      case "backFromSecret": page = wordleReturnPage; break;
      case "backFromCheckout": page = payoutReturnPage; break;
      case "finish": page = "done"; break;
      case "restart": state.reset(); secretMenuMessage = ""; wordleMessage = ""; page = "welcome"; break;
    }
    render();
  });

  app.addEventListener("change", event => {
    if (event.target.matches("[data-item]")) state.toggleItem(event.target.dataset.item);
    if (event.target.name === "payment") state.set("payment", event.target.value);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Start a fresh visit? This clears your current selections.")) {
      state.reset();
      page = "welcome";
      render();
    }
  });

  render();
})();
