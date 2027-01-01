(() => {
  const app = document.getElementById("app");
  const state = window.CafeState;
  const data = window.CAFE_DATA;
  let page = "welcome";
  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
  const progressPage = {
    welcome: "welcome",
    mood: "mood",
    model: "model",
    path: "path",
    fightType: "details",
    location: "details",
    collection: "details",
    menu: "details",
    secret: "details",
    summary: "summary",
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
        return `<button class="choice ${selected === value ? "selected" : ""}" data-select="${field}" data-value="${esc(value)}">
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
    } else if (page === "path") {
      app.innerHTML = `${heading("WHAT WOULD YOU LIKE TO DO?", "Fight or serve?", "Choose how you'd like to continue.")}
        <div class="grid option-grid">
          <button class="choice path-choice" data-action="chooseFight"><strong>Fight</strong><span>Choose a fight style and location.</span></button>
          <button class="choice path-choice" data-action="chooseServe"><strong>Serve</strong><span>Browse the café menu.</span></button>
        </div>
        ${actions(button("BACK", "backModel", true))}`;
    } else if (page === "fightType") {
      app.innerHTML = `${heading("CHOOSE YOUR FIGHT", "What kind of fight?", "Select a fight style.")}
        ${cards(data.fightTypes, current.fightType, "fightType")}
        ${actions(button("BACK", "backPath", true))}`;
    } else if (page === "location") {
      app.innerHTML = `${heading("PICK A LOCATION", "Where should it take place?", "Choose a location for your fight.")}
        ${cards(data.locations, current.location, "location")}
        ${actions(button("BACK", "backFightType", true))}`;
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
        ${actions(button("BACK", "backCollection", true), button("SECRET MENU", "secret", true), button("VIEW SUMMARY", "toSummary"))}`;
    } else if (page === "secret") {
      state.set("secretVisited", true);
      app.innerHTML = `${heading("A LITTLE EXTRA", "The secret menu", "This corner is being prepared for a future café update.")}
        <div class="notice"><strong>Something special is brewing…</strong>The secret menu isn't available yet. Your regular selections are safely saved, and you can return to them whenever you're ready.</div>
        ${actions(button("BACK TO MY MENU", "backMenu"))}`;
    } else if (page === "summary") {
      const rows = [
        ["Guest", current.name],
        ["Mood", current.mood],
        ["Model category", current.modelCategory],
        ["Choice", current.path === "fight" ? "Fight" : "Serve"]
      ];
      if (current.path === "fight") {
        rows.push(["Fight type", current.fightType], ["Location", current.location]);
      } else {
        const chosen = current.items.length ? current.items.join(", ") : "No menu items selected";
        rows.push(
          ["Collection", current.collection],
          ["Your choices", chosen],
          ["Secret menu", current.secretVisited ? "Visited" : "Not visited"]
        );
      }
      const summaryRows = rows.map(([label, value]) => `
        <div class="summary-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("");
      const payment = current.path === "serve" ? `
        <div class="payment-prompt">How would you like to pay?</div>
        <div class="payment">${["At the counter", "Cash", "Card"].map(method => `
          <label><input type="radio" name="payment" value="${method}" ${current.payment === method ? "checked" : ""}>${method}</label>`).join("")}</div>
        <p class="fineprint">This is a demo selection only. No payment is taken or processed.</p>` : "";
      const backAction = current.path === "fight" ? "backLocation" : "backMenu";
      const backLabel = current.path === "fight" ? "EDIT LOCATION" : "EDIT MENU";
      app.innerHTML = `${heading("YOUR VISIT", `Looking good, ${current.name}!`, "Here is a summary of your selections.")}
        <div class="summary">${summaryRows}${payment}</div>
        ${actions(button(backLabel, backAction, true), button("FINISH VISIT", "finish"))}`;
    } else if (page === "done") {
      app.innerHTML = `${heading("THANK YOU FOR VISITING", `See you soon, ${current.name}!`, "Your visit has been saved on this device.")}
        <div class="notice"><strong>Have a lovely day.</strong>Your selections remain saved here until you start a new visit.</div>
        ${actions(button("START A NEW VISIT", "restart"))}`;
    }
  }

  app.addEventListener("click", event => {
    const selector = event.target.closest("[data-select]");
    if (selector) {
      state.set(selector.dataset.select, selector.dataset.value);
      if (selector.dataset.select === "mood") page = "model";
      else if (selector.dataset.select === "modelCategory") page = "path";
      else if (selector.dataset.select === "fightType") page = "location";
      else if (selector.dataset.select === "location") page = "summary";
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
      case "backModel": page = "model"; break;
      case "backPath": page = "path"; break;
      case "chooseFight": state.set("path", "fight"); page = "fightType"; break;
      case "chooseServe": state.set("path", "serve"); page = "collection"; break;
      case "backFightType": page = "fightType"; break;
      case "backLocation": page = "location"; break;
      case "toMenu": if (state.get().collection) page = "menu"; break;
      case "backCollection": page = "collection"; break;
      case "secret": page = "secret"; break;
      case "backMenu": page = "menu"; break;
      case "toSummary": page = "summary"; break;
      case "finish": page = "done"; break;
      case "restart": state.reset(); page = "welcome"; break;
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
