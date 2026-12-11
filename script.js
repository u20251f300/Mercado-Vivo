/* ==========================================================================
   MERCADO VIVO — Lógica Interactiva Compartida (Vanilla JS)
   Flujo completo: Antes, Durante y Después + Accesibilidad WCAG 2.2 AA
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const segment = document.body.dataset.segment || "trabajadores";

  // Catálogo unificado con metadatos para clasificación múltiple y porciones
  const PRODUCTS = [
    {
      id: "pollo-tiras",
      name: "Filete de pollo en tiras",
      unit: "200 g (1 porción)",
      price: 5.5,
      category: "proteinas",
      prepTime: 15,
      diets: ["alto-proteina"],
      stall: "Puesto 12 — Avícola Don Lucho",
      details: "Cortado y limpio listo para sartén o saltado. Conservado en cadena de frío."
    },
    {
      id: "mix-verduras",
      name: "Mix de verduras picadas",
      unit: "Bolsa 250 g",
      price: 3.0,
      category: "verduras",
      prepTime: 15,
      diets: ["vegetariano"],
      stall: "Puesto 4 — Huerta San Miguel",
      details: "Zanahoria, brócoli, vainita y pimiento lavados y listos para cocinar."
    },
    {
      id: "arroz-listo",
      name: "Arroz graneado casero",
      unit: "Envase 1 taza",
      price: 2.0,
      category: "abarrotes",
      prepTime: 0,
      diets: ["vegetariano"],
      stall: "Puesto 19 — Cocina del Mercado",
      details: "Preparado el mismo día con ajo y sal justa. Solo calienta 2 minutos."
    },
    {
      id: "palta-fuerte",
      name: "Palta fuerte en su punto",
      unit: "1 unidad mediana",
      price: 3.5,
      category: "frutas",
      prepTime: 0,
      diets: ["vegetariano"],
      stall: "Puesto 7 — Frutas Doña Carmen",
      details: "Seleccionada a mano para consumo hoy mismo. Ideal para pan o ensalada."
    },
    {
      id: "lentejas-cocidas",
      name: "Lentejas cocidas listas",
      unit: "Envase 250 g",
      price: 3.0,
      category: "abarrotes",
      prepTime: 0,
      diets: ["vegetariano", "alto-proteina"],
      stall: "Puesto 19 — Cocina del Mercado",
      details: "Cocidas sin preservantes. Fuente rápida de hierro y proteína."
    },
    {
      id: "huevos-corral",
      name: "Huevos frescos de corral",
      unit: "Paquete x 4 unid.",
      price: 2.5,
      category: "proteinas",
      prepTime: 15,
      diets: ["vegetariano", "alto-proteina"],
      stall: "Puesto 14 — Granja El Valle",
      details: "Porción pensada para una persona o familia pequeña."
    },
    {
      id: "ensalada-fresca",
      name: "Ensalada fresca del día",
      unit: "Bowl 300 g",
      price: 6.5,
      category: "verduras",
      prepTime: 0,
      diets: ["vegetariano"],
      stall: "Puesto 4 — Huerta San Miguel",
      details: "Lechuga orgánica, tomate cherry, pepino y aliño de limón aparte."
    },
    {
      id: "manzanas-pack",
      name: "Manzanas Israel dulces",
      unit: "Bolsa x 4 unid.",
      price: 4.0,
      category: "frutas",
      prepTime: 0,
      diets: ["vegetariano"],
      stall: "Puesto 7 — Frutas Doña Carmen",
      details: "Lavadas, crujientes y listas para llevar a la oficina o merienda."
    },
    {
      id: "papa-amarilla",
      name: "Papa amarilla seleccionada",
      unit: "1/2 kilo",
      price: 3.2,
      category: "verduras",
      prepTime: 30,
      diets: ["vegetariano"],
      stall: "Puesto 2 — Tubérculos Andinos",
      details: "Ideal para puré suave, sancochado o sopa casera."
    },
    {
      id: "avena-grano",
      name: "Avena en hojuelas tradicional",
      unit: "Bolsa 300 g",
      price: 2.8,
      category: "abarrotes",
      prepTime: 15,
      diets: ["vegetariano"],
      stall: "Puesto 22 — Granos y Semillas",
      details: "Rinde 8 desayunos nutritivos. Cocción rápida en 5 minutos."
    }
  ];

  // Listas guardadas y recetas (Etapa ANTES)
  const PRESET_LISTS = {
    cenas15: ["pollo-tiras", "mix-verduras", "arroz-listo"],
    despensa: ["huevos-corral", "palta-fuerte", "avena-grano", "papa-amarilla"],
    oficina: ["manzanas-pack", "ensalada-fresca"],
    receta_saltado: ["pollo-tiras", "mix-verduras", "arroz-listo"],
    receta_bowl: ["lentejas-cocidas", "huevos-corral", "palta-fuerte"]
  };

  // Estado de la aplicación
  let cart = [];
  let lastSnapshot = null;
  let lastOrder = null;
  let realtimeStep = 0;

  const ORDER_STEPS = [
    { label: "Pedido recibido en Mercado Vivo", percent: 33 },
    { label: "Empacando tus productos frescos en los puestos", percent: 66 },
    { label: "¡Listo! Tu pedido espera en puerta o salió en camino", percent: 100 }
  ];

  // Referencias al DOM
  const productGrid = document.getElementById("product-grid");
  const resultsCount = document.getElementById("results-count");
  const cartList = document.getElementById("cart-list");
  const cartEmptyMsg = document.getElementById("cart-empty-msg");
  const cartTotalEl = document.getElementById("cart-total");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const checkoutForm = document.getElementById("checkout-form");
  const postPurchaseSection = document.getElementById("post-purchase-section");
  const receiptDetails = document.getElementById("receipt-details");
  const repeatOrderBtn = document.getElementById("repeat-order-btn");

  const liveAnnouncer = document.getElementById("live-announcer");
  const statusBanner = document.getElementById("status-banner");
  const statusMessage = document.getElementById("status-message");
  const undoBtn = document.getElementById("undo-btn");

  const confirmDialog = document.getElementById("confirm-dialog");
  const confirmTitle = document.getElementById("confirm-title");
  const confirmDesc = document.getElementById("confirm-desc");
  const confirmCancel = document.getElementById("confirm-cancel");
  const confirmAccept = document.getElementById("confirm-accept");

  const searchInput = document.getElementById("buscar-producto");
  const categorySelect = document.getElementById("filtro-categoria");
  const timeSelect = document.getElementById("filtro-tiempo");
  const priceSelect = document.getElementById("filtro-precio");
  const dietSelect = document.getElementById("filtro-dieta");
  const resetFiltersBtn = document.getElementById("limpiar-filtros");

  const budgetInput = document.getElementById("budget-limit");

  /* ------------------------------------------------------------------------
     Utilidades de formato, anuncios accesibles y diálogo de confirmación
     ------------------------------------------------------------------------ */
  function formatMoney(amount) {
    return `S/ ${amount.toFixed(2)}`;
  }

  function announce(message, allowUndo = false) {
    if (liveAnnouncer) liveAnnouncer.textContent = message;
    if (statusBanner && statusMessage) {
      statusMessage.textContent = message;
      statusBanner.hidden = false;
      if (undoBtn) undoBtn.hidden = !allowUndo;
    }
  }

  function updateStage(activeStage) {
    const order = ["antes", "durante", "despues"];
    const activeIndex = order.indexOf(activeStage);
    document.querySelectorAll("#stage-tracker .stage-step").forEach((stepEl) => {
      const idx = order.indexOf(stepEl.dataset.stage);
      stepEl.classList.remove("is-active", "is-completed");
      stepEl.removeAttribute("aria-current");
      if (idx < activeIndex) {
        stepEl.classList.add("is-completed");
      } else if (idx === activeIndex) {
        stepEl.classList.add("is-active");
        stepEl.setAttribute("aria-current", "step");
      }
    });
  }

  // Prevención de errores: diálogo modal accesible con promesa
  function askConfirmation(title, message) {
    return new Promise((resolve) => {
      if (!confirmDialog || typeof confirmDialog.showModal !== "function") {
        resolve(window.confirm(`${title}\n\n${message}`));
        return;
      }

      confirmTitle.textContent = title;
      confirmDesc.textContent = message;
      confirmDialog.showModal();

      const onAccept = () => {
        cleanup();
        confirmDialog.close();
        resolve(true);
      };
      const onCancel = () => {
        cleanup();
        confirmDialog.close();
        resolve(false);
      };
      const onDialogCancel = () => {
        cleanup();
        resolve(false);
      };

      function cleanup() {
        confirmAccept.removeEventListener("click", onAccept);
        confirmCancel.removeEventListener("click", onCancel);
        confirmDialog.removeEventListener("cancel", onDialogCancel);
      }

      confirmAccept.addEventListener("click", onAccept);
      confirmCancel.addEventListener("click", onCancel);
      confirmDialog.addEventListener("cancel", onDialogCancel);
    });
  }

  /* ------------------------------------------------------------------------
     ETAPA 1 (ANTES): Renderizado y Clasificación Múltiple
     ------------------------------------------------------------------------ */
  function getFilteredProducts() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const category = categorySelect?.value || "todas";
    const maxTime = timeSelect?.value || "todos";
    const maxPrice = priceSelect?.value || "todos";
    const diet = dietSelect?.value || "todas";

    return PRODUCTS.filter((p) => {
      const matchQuery = !query || p.name.toLowerCase().includes(query) || p.details.toLowerCase().includes(query);
      const matchCategory = category === "todas" || p.category === category;
      const matchTime = maxTime === "todos" || p.prepTime <= Number(maxTime);
      const matchPrice = maxPrice === "todos" || p.price <= Number(maxPrice);
      const matchDiet = diet === "todas" || p.diets.includes(diet);
      return matchQuery && matchCategory && matchTime && matchPrice && matchDiet;
    });
  }

  function renderProducts() {
    if (!productGrid) return;
    const filtered = getFilteredProducts();

    if (resultsCount) {
      resultsCount.textContent = `Mostrando ${filtered.length} de ${PRODUCTS.length} productos`;
    }

    if (filtered.length === 0) {
      productGrid.innerHTML = `<p class="muted-text">No encontramos productos con esos filtros. Prueba limpiar la búsqueda.</p>`;
      return;
    }

    productGrid.innerHTML = filtered.map((p) => {
      const timeLabel = p.prepTime === 0 ? "Listo para comer" : `Listo en ${p.prepTime} min`;
      const btnText = segment === "mayores" ? "Agregar a mi canasta" : "+ Agregar";
      return `
        <article class="product-card">
          <div>
            <div class="product-top">
              <h3 class="product-title">${p.name}</h3>
              <span class="product-price">${formatMoney(p.price)}</span>
            </div>
            <p class="product-meta">${p.unit}</p>
            <div class="badge-row">
              <span class="badge">${timeLabel}</span>
              ${p.diets.includes("alto-proteina") ? '<span class="badge">Alto en proteína</span>' : ""}
            </div>
          </div>

          <details class="product-details">
            <summary>Ver puesto y detalles</summary>
            <p><strong>${p.stall}</strong></p>
            <p>${p.details}</p>
          </details>

          <button type="button" class="btn btn-primary btn-block add-to-cart-btn" data-id="${p.id}">
            ${btnText}
          </button>
        </article>
      `;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     ETAPA 2 (DURANTE): Canasta, Presupuesto y Prevención de Errores
     ------------------------------------------------------------------------ */
  function saveSnapshot() {
    lastSnapshot = cart.map((item) => ({ ...item }));
  }

  function getDeliveryFee() {
    const selected = checkoutForm?.querySelector('input[name="modalidad"]:checked')?.value || "";
    if (selected.includes("S/ 4.00") || selected.includes("domicilio")) return 4.0;
    if (selected.includes("S/ 2.50") || selected.includes("bici")) return 2.5;
    return 0;
  }

  function getCartSubtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function updateBudgetMeter() {
    if (!budgetInput) return;
    const limit = Math.max(1, Number(budgetInput.value) || 35);
    const spent = getCartSubtotal();
    const remaining = limit - spent;
    const percent = Math.min(100, Math.round((spent / limit) * 100));

    const spentEl = document.getElementById("budget-spent");
    const remEl = document.getElementById("budget-remaining");
    const progressEl = document.getElementById("budget-progress");
    const fillEl = document.getElementById("budget-progress-fill");
    const alertEl = document.getElementById("budget-alert");

    if (spentEl) spentEl.textContent = formatMoney(spent);
    if (remEl) remEl.textContent = formatMoney(Math.max(0, remaining));
    if (progressEl) progressEl.setAttribute("aria-valuenow", String(percent));
    if (fillEl) {
      fillEl.style.width = `${percent}%`;
      fillEl.classList.toggle("is-over", remaining < 0);
    }
    if (alertEl) {
      alertEl.textContent = remaining < 0
        ? `Te pasaste por ${formatMoney(Math.abs(remaining))}. Puedes quitar un producto o ajustar tu presupuesto.`
        : "";
    }
  }

  function renderCart() {
    if (!cartList) return;

    if (cart.length === 0) {
      cartList.innerHTML = "";
      if (cartEmptyMsg) cartEmptyMsg.hidden = false;
      if (clearCartBtn) clearCartBtn.hidden = true;
      updateStage(lastOrder ? "despues" : "antes");
    } else {
      if (cartEmptyMsg) cartEmptyMsg.hidden = true;
      if (clearCartBtn) clearCartBtn.hidden = false;
      updateStage("durante");

      cartList.innerHTML = cart.map((item) => `
        <li class="cart-item">
          <div class="cart-item-info">
            <strong>${item.name}</strong>
            <span>${item.qty} × ${formatMoney(item.price)} = <strong>${formatMoney(item.price * item.qty)}</strong></span>
          </div>
          <div class="cart-item-controls">
            <button type="button" class="btn btn-outline btn-sm qty-dec" data-id="${item.id}" aria-label="Disminuir cantidad de ${item.name}">−</button>
            <button type="button" class="btn btn-outline btn-sm qty-inc" data-id="${item.id}" aria-label="Aumentar cantidad de ${item.name}">+</button>
            <button type="button" class="btn btn-danger-outline btn-sm remove-item" data-id="${item.id}" aria-label="Quitar ${item.name} de la canasta">Quitar</button>
          </div>
        </li>
      `).join("");
    }

    const total = getCartSubtotal() + (cart.length > 0 ? getDeliveryFee() : 0);
    if (cartTotalEl) cartTotalEl.textContent = formatMoney(total);
    updateBudgetMeter();
  }

  function addToCart(productId, silent = false) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    saveSnapshot();
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
    renderCart();
    if (!silent) {
      announce(`Agregaste ${product.name} a tu canasta.`, true);
    }
  }

  async function removeFromCart(productId) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;

    const ok = await askConfirmation(
      "Quitar producto",
      `¿Seguro que deseas quitar "${item.name}" de tu canasta?`
    );
    if (!ok) return;

    saveSnapshot();
    cart = cart.filter((i) => i.id !== productId);
    renderCart();
    announce(`Quitaste ${item.name} de tu canasta.`, true);
  }

  /* ------------------------------------------------------------------------
     ETAPA 3 (DESPUÉS): Confirmación, Recibo, Seguimiento, Evaluación y Recompra
     ------------------------------------------------------------------------ */
  function showPostPurchase(order) {
    lastOrder = order;
    realtimeStep = 0;
    updateStage("despues");

    if (postPurchaseSection) {
      postPurchaseSection.hidden = false;
      postPurchaseSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (receiptDetails) {
      const itemsHtml = order.items
        .map((i) => `<li>${i.qty} × ${i.name} — ${formatMoney(i.price * i.qty)}</li>`)
        .join("");

      receiptDetails.innerHTML = `
        <p><strong>Pedido N.º ${order.code}</strong> — A nombre de <strong>${order.customer}</strong></p>
        <p><strong>Modalidad:</strong> ${order.modality}${order.schedule ? ` (${order.schedule})` : ""}</p>
        <ul>${itemsHtml}</ul>
        <p><strong>Total pagado: ${formatMoney(order.total)}</strong></p>
      `;
    }

    // Reiniciar simulador de estado en tiempo real (Segmento 1)
    updateRealtimeStatus();

    // Limpiar calificación previa
    document.querySelectorAll(".rating-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
    const feedback = document.getElementById("rating-feedback");
    if (feedback) feedback.textContent = "";
  }

  function updateRealtimeStatus() {
    const textEl = document.getElementById("realtime-status-text");
    const progEl = document.getElementById("order-progress");
    const fillEl = document.getElementById("order-progress-fill");
    if (!textEl || !progEl || !fillEl) return;

    const step = ORDER_STEPS[realtimeStep];
    textEl.textContent = step.label;
    progEl.setAttribute("aria-valuenow", String(step.percent));
    fillEl.style.width = `${step.percent}%`;
  }

  /* ------------------------------------------------------------------------
     Eventos Globales
     ------------------------------------------------------------------------ */
  // Filtros múltiples
  [searchInput, categorySelect, timeSelect, priceSelect, dietSelect].forEach((el) => {
    if (el) el.addEventListener("input", renderProducts);
  });

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      if (categorySelect) categorySelect.value = "todas";
      if (timeSelect) timeSelect.value = "todos";
      if (priceSelect) priceSelect.value = "todos";
      if (dietSelect) dietSelect.value = "todas";
      renderProducts();
      announce("Mostrando todos los productos del mercado.");
    });
  }

  // Listas rápidas y recetas
  document.querySelectorAll(".quick-list-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const listIds = PRESET_LISTS[btn.dataset.list] || [];
      saveSnapshot();
      listIds.forEach((id) => addToCart(id, true));
      renderCart();
      announce(`Cargamos ${listIds.length} productos en tu canasta.`, true);
    });
  });

  // Delegación en catálogo
  if (productGrid) {
    productGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".add-to-cart-btn");
      if (btn) addToCart(btn.dataset.id);
    });
  }

  // Delegación en canasta
  if (cartList) {
    cartList.addEventListener("click", (e) => {
      const decBtn = e.target.closest(".qty-dec");
      const incBtn = e.target.closest(".qty-inc");
      const remBtn = e.target.closest(".remove-item");

      if (incBtn) {
        addToCart(incBtn.dataset.id);
      } else if (decBtn) {
        const item = cart.find((i) => i.id === decBtn.dataset.id);
        if (!item) return;
        if (item.qty === 1) {
          removeFromCart(item.id);
        } else {
          saveSnapshot();
          item.qty -= 1;
          renderCart();
          announce(`Cantidad de ${item.name} reducida a ${item.qty}.`, true);
        }
      } else if (remBtn) {
        removeFromCart(remBtn.dataset.id);
      }
    });
  }

  // Vaciar canasta con prevención de errores
  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", async () => {
      const ok = await askConfirmation(
        "Vaciar canasta",
        "Se quitarán todos los productos de tu canasta actual. ¿Deseas continuar?"
      );
      if (!ok) return;
      saveSnapshot();
      cart = [];
      renderCart();
      announce("Tu canasta quedó vacía.", true);
    });
  }

  // Botón Deshacer (Autonomía)
  if (undoBtn) {
    undoBtn.addEventListener("click", () => {
      if (!lastSnapshot) return;
      cart = lastSnapshot.map((i) => ({ ...i }));
      lastSnapshot = null;
      renderCart();
      announce("Se deshizo el último cambio en tu canasta.", false);
    });
  }

  // Cambio de modalidad de entrega o presupuesto
  if (checkoutForm) {
    checkoutForm.addEventListener("change", (e) => {
      if (e.target.name === "modalidad") renderCart();
    });
  }
  if (budgetInput) {
    budgetInput.addEventListener("input", updateBudgetMeter);
  }

  // Validación y envío del pedido (Prevención de errores)
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (cart.length === 0) {
        announce("Primero agrega al menos un producto a tu canasta.");
        return;
      }

      const nameInput = document.getElementById("nombre-comprador");
      const nameError = document.getElementById("nombre-error");
      const scheduleInput = document.getElementById("horario-entrega");
      const scheduleError = document.getElementById("horario-error");
      const phoneInput = document.getElementById("telefono-comprador");
      const phoneError = document.getElementById("telefono-error");

      let isValid = true;

      if (nameInput && nameInput.value.trim().length < 2) {
        if (nameError) nameError.textContent = "Por favor, escribe tu nombre para identificar el pedido.";
        nameInput.focus();
        isValid = false;
      } else if (nameError) {
        nameError.textContent = "";
      }

      if (scheduleInput && !scheduleInput.value) {
        if (scheduleError) scheduleError.textContent = "Elige un horario de recojo o entrega.";
        if (isValid) scheduleInput.focus();
        isValid = false;
      } else if (scheduleError) {
        scheduleError.textContent = "";
      }

      if (phoneInput && phoneInput.value.trim().length < 7) {
        if (phoneError) phoneError.textContent = "Ingresa un número de teléfono válido para avisarte.";
        if (isValid) phoneInput.focus();
        isValid = false;
      } else if (phoneError) {
        phoneError.textContent = "";
      }

      if (!isValid) return;

      const total = getCartSubtotal() + getDeliveryFee();
      const modality = checkoutForm.querySelector('input[name="modalidad"]:checked')?.value || "Recojo en mercado";

      const confirmed = await askConfirmation(
        "Confirmar tu compra",
        `Vas a confirmar ${cart.length} tipo(s) de producto por un total de ${formatMoney(total)} (${modality}). ¿Deseas finalizar?`
      );
      if (!confirmed) return;

      const order = {
        code: `MV-${Math.floor(1000 + Math.random() * 9000)}`,
        customer: nameInput.value.trim(),
        modality,
        schedule: scheduleInput?.value || "",
        items: cart.map((i) => ({ ...i })),
        total
      };

      cart = [];
      lastSnapshot = null;
      renderCart();
      showPostPurchase(order);
      announce(`¡Pedido ${order.code} confirmado con éxito!`);
    });
  }

  // Simular avance de estado en tiempo real (Segmento 1)
  const simulateStepBtn = document.getElementById("simulate-step-btn");
  if (simulateStepBtn) {
    simulateStepBtn.addEventListener("click", () => {
      realtimeStep = (realtimeStep + 1) % ORDER_STEPS.length;
      updateRealtimeStatus();
      announce(`Estado actualizado: ${ORDER_STEPS[realtimeStep].label}`);
    });
  }

  // Evaluación del servicio (Después)
  document.querySelectorAll(".rating-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".rating-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const feedback = document.getElementById("rating-feedback");
      if (feedback) {
        feedback.textContent = "¡Gracias por tu opinión! Nos ayuda a mejorar el servicio de Mercado Vivo.";
      }
      announce("Gracias por calificar tu experiencia en Mercado Vivo.");
    });
  });

  // Repetir compra (Después -> Durante)
  if (repeatOrderBtn) {
    repeatOrderBtn.addEventListener("click", () => {
      if (!lastOrder) return;
      saveSnapshot();
      cart = lastOrder.items.map((i) => ({ ...i }));
      renderCart();
      announce("Cargamos nuevamente los productos de tu última compra en tu canasta.", true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Controles Inclusivos (Segmento 3: Tamaño de fuente, contraste, lectura simple)
     ------------------------------------------------------------------------ */
  const savedFontSize = localStorage.getItem("mv_font_size") || "normal";
  const savedContrast = localStorage.getItem("mv_high_contrast") === "true";
  const savedSimple = localStorage.getItem("mv_simple_reading") === "true";

  function applyAccessibilityPrefs() {
    document.documentElement.dataset.fontSize = localStorage.getItem("mv_font_size") || "normal";
    document.body.classList.toggle("high-contrast", localStorage.getItem("mv_high_contrast") === "true");
    document.body.classList.toggle("simple-reading", localStorage.getItem("mv_simple_reading") === "true");

    const currentSize = document.documentElement.dataset.fontSize;
    document.querySelectorAll(".font-size-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.size === currentSize));
    });

    const contrastBtn = document.getElementById("toggle-contrast");
    if (contrastBtn) contrastBtn.setAttribute("aria-pressed", String(document.body.classList.contains("high-contrast")));

    const simpleBtn = document.getElementById("toggle-simple");
    if (simpleBtn) simpleBtn.setAttribute("aria-pressed", String(document.body.classList.contains("simple-reading")));
  }

  document.querySelectorAll(".font-size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.setItem("mv_font_size", btn.dataset.size);
      applyAccessibilityPrefs();
      announce(`Tamaño de letra cambiado a ${btn.textContent}.`);
    });
  });

  const contrastBtn = document.getElementById("toggle-contrast");
  if (contrastBtn) {
    contrastBtn.addEventListener("click", () => {
      const next = !document.body.classList.contains("high-contrast");
      localStorage.setItem("mv_high_contrast", String(next));
      applyAccessibilityPrefs();
      announce(next ? "Modo de alto contraste activado." : "Modo de alto contraste desactivado.");
    });
  }

  const simpleBtn = document.getElementById("toggle-simple");
  if (simpleBtn) {
    simpleBtn.addEventListener("click", () => {
      const next = !document.body.classList.contains("simple-reading");
      localStorage.setItem("mv_simple_reading", String(next));
      applyAccessibilityPrefs();
      announce(next ? "Modo lectura simple activado." : "Modo lectura simple desactivado.");
    });
  }

  const requestCallBtn = document.getElementById("request-call-btn");
  if (requestCallBtn) {
    requestCallBtn.addEventListener("click", async () => {
      const ok = await askConfirmation(
        "Solicitar llamada de ayuda",
        "Un asesor amable de Mercado Vivo te llamará en menos de 5 minutos para ayudarte con tu compra. ¿Confirmas la solicitud?"
      );
      if (ok) {
        announce("Solicitud registrada. Un asesor de Mercado Vivo te llamará en breve.");
      }
    });
  }

  // Inicialización
  localStorage.setItem("mv_font_size", savedFontSize);
  localStorage.setItem("mv_high_contrast", String(savedContrast));
  localStorage.setItem("mv_simple_reading", String(savedSimple));
  applyAccessibilityPrefs();
  renderProducts();
  renderCart();
});