(() => {
  const app = document.getElementById("app");
  const state = window.CafeState;
  const data = window.CAFE_DATA;
  let page = "welcome";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const setProgress = () => document.querySelectorAll(".step").forEach(el => el.classList.toggle("active", el.dataset.step === page));
  const heading = (tag,title,sub) => `<div class="panel-heading"><span class="tag">${tag}</span><h2>${title}</h2><p>${sub}</p></div>`;
  const button = (label, action, secondary=false, disabled=false) => `<button class="btn ${secondary?'secondary':''}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
  function render() {
    setProgress();
    const s = state.get();
    if (page === "welcome") {
      app.innerHTML = `${heading("YOUR VISIT BEGINS HERE","First, what should we call you?","Add a name to personalise your café visit.")}<div class="field"><label for="guestName">Your name</label><input id="guestName" maxlength="28" placeholder="Enter your name" value="${esc(s.name)}" autocomplete="given-name"></div><div class="actions">${button("ENTER THE CAFÉ","toCollection",false,!s.name.trim())}</div>`;
      document.getElementById("guestName").addEventListener("input", e => { state.set("name",e.target.value); app.querySelector('[data-action="toCollection"]').disabled = !e.target.value.trim(); });
    } else if (page === "collection") {
      app.innerHTML = `${heading("A WORLD OF LITTLE FAVOURITES","Choose a collection","Pick the section you'd like to explore.")}<div class="grid">${data.collections.map(([name,desc])=>`<button class="choice ${s.collection===name?'selected':''}" data-collection="${esc(name)}"><span class="tick">${s.collection===name?'✓':''}</span><strong>${esc(name)}</strong><span>${esc(desc)}</span></button>`).join("")}</div><div class="actions">${button("BACK","backWelcome",true)}${button("CONTINUE","toMenu",false,!s.collection)}</div>`;
    } else if (page === "menu") {
      const items = data.menu.filter(([,group]) => group === s.collection);
      app.innerHTML = `${heading(esc(s.collection).toUpperCase(),"Make it yours, "+esc(s.name),"Choose as many items as you like.")}<div class="menu-list">${items.map(([name])=>`<div class="menu-item"><input type="checkbox" id="item-${data.menu.indexOf(data.menu.find(x=>x[0]===name))}" data-item="${esc(name)}" ${s.items.includes(name)?'checked':''}><label for="item-${data.menu.indexOf(data.menu.find(x=>x[0]===name))}">${esc(name)}<small>${esc(s.collection)}</small></label></div>`).join("")}</div><div class="actions">${button("BACK","backCollection",true)}${button("SECRET MENU","secret",true)}${button("VIEW SUMMARY","toSummary")}</div>`;
    } else if (page === "secret") {
      state.set("secretVisited",true);
      app.innerHTML = `${heading("A LITTLE EXTRA","The secret menu","This corner is being prepared for a future café update.")}<div class="notice"><strong>Something special is brewing…</strong>The secret menu isn't available yet. Your regular selections are safely saved, and you can return to them whenever you're ready.</div><div class="actions">${button("BACK TO MY MENU","backMenu")}</div>`;
    } else if (page === "summary") {
      const chosen = s.items.length ? s.items.map(esc).join(", ") : "No menu items selected";
      app.innerHTML = `${heading("YOUR CAFÉ VISIT","Looking good, "+esc(s.name)+"!","Here is a summary of your selections.")}<div class="summary"><div class="summary-row"><span>Guest</span><strong>${esc(s.name)}</strong></div><div class="summary-row"><span>Collection</span><strong>${esc(s.collection)}</strong></div><div class="summary-row"><span>Your choices</span><strong>${chosen}</strong></div><div class="summary-row"><span>Secret menu</span><strong>${s.secretVisited?'Visited':'Not visited'}</strong></div><div style="margin-top:22px;color:var(--muted);font-size:12px">How would you like to pay?</div><div class="payment">${["At the counter","Cash","Card"].map(p=>`<label><input type="radio" name="payment" value="${p}" ${s.payment===p?'checked':''}>${p}</label>`).join("")}</div><p class="fineprint">This is a demo selection only. No payment is taken or processed.</p></div><div class="actions">${button("EDIT MENU","backMenu",true)}${button("FINISH VISIT","finish")}</div>`;
    } else if (page === "done") {
      app.innerHTML = `${heading("THANK YOU FOR VISITING","See you soon, "+esc(s.name)+"!","Your café visit has been saved on this device.")}<div class="notice"><strong>Have a lovely day.</strong>Your selections remain saved here until you start a new visit.</div><div class="actions">${button("START A NEW VISIT","restart")}</div>`;
    }
  }
  app.addEventListener("click", e => {
    const collection = e.target.closest("[data-collection]");
    if (collection) { state.set("collection",collection.dataset.collection); render(); return; }
    const el = e.target.closest("[data-action]"); if (!el || el.disabled) return;
    switch(el.dataset.action) {
      case "toCollection": if(state.get().name.trim()) page="collection"; break;
      case "backWelcome": page="welcome"; break;
      case "toMenu": if(state.get().collection) page="menu"; break;
      case "backCollection": page="collection"; break;
      case "secret": page="secret"; break;
      case "backMenu": page="menu"; break;
      case "toSummary": page="summary"; break;
      case "finish": page="done"; break;
      case "restart": state.reset(); page="welcome"; break;
    }
    render();
  });
  app.addEventListener("change", e => {
    if(e.target.matches("[data-item]")) state.toggleItem(e.target.dataset.item);
    if(e.target.name==="payment") state.set("payment",e.target.value);
  });
  document.getElementById("resetBtn").addEventListener("click",()=>{if(confirm("Start a fresh café visit? This clears your current selections.")){state.reset();page="welcome";render();}});
  render();
})();