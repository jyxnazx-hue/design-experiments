const RESPONSES = {
  silkRoad: {
    prompt: "Can you explain me about silk road route?",
    variants: {
      compressed: [
        "The <strong>Silk Road</strong> was a shifting network of overland caravan trails and sea lanes linking East Asia with the Mediterranean for roughly 1,500 years through regional relay trade.",
        "Rather than one single highway, the <strong>Silk Road</strong> connected Eurasia through interlocking land and maritime corridors where merchants traded goods in short stages."
      ],
      balanced: [
        "The <strong>Silk Road</strong> was not a single paved road, but a vast, shifting network of overland caravan trails and maritime sea lanes connecting East Asia with the Mediterranean, South Asia, Persia, and East Africa for roughly 1,500 years (c. 130 BCE – 1453 CE).",
        "Linking oasis cities like Dunhuang and Samarkand with Mediterranean ports, the <strong>Silk Road</strong> moved silk, spices, glassware, and horses in regional segments rather than single end-to-end trips."
      ],
      expanded: [
        "The <strong>Silk Road</strong> was not a single paved road, but a vast, shifting network of overland caravan trails and maritime sea lanes connecting East Asia with the Mediterranean, South Asia, Persia, and East Africa for roughly 1,500 years (c. 130 BCE – 1453 CE). Beyond luxury goods, it carried papermaking, compass navigation, and religious traditions like Buddhism and Islam across empires.",
        "Operating through multi-step relay merchants in oasis hubs from Chang’an to Antioch, the <strong>Silk Road</strong> functioned as Eurasia’s primary conduit for commerce, technology, and cultural exchange—evolving as maritime Indian Ocean routes rivaled overland desert paths."
      ]
    }
  },
  caravan: {
    prompt: "Explore daily life and hazards for caravan merchants",
    variants: {
      compressed: [
        "Caravan merchants traveled in guarded camel convoys between oasis towns, facing extreme desert heat, mountain passes, bandits, and local tariffs."
      ],
      balanced: [
        "Merchants rarely traveled the entire route alone; instead, they joined armed camel caravans moving between oasis caravanserais. Along the way, they navigated freezing mountain passes, Taklamakan sandstorms, water shortages, and shifting border taxes."
      ],
      expanded: [
        "Life along the overland Silk Road revolved around seasonal windows and fortified roadside inns called <strong>caravanserais</strong>, spaced a day’s camel journey apart. Merchants traded silk and silver in short relay legs while contending with altitude sickness in the Pamirs, desert heat, bandit raids, and local tolls."
      ]
    }
  },
  maritime: {
    prompt: "Compare the overland routes with the Maritime Silk Road",
    variants: {
      compressed: [
        "While overland routes relied on camel caravans across Central Asia, the <strong>Maritime Silk Road</strong> used monsoon-driven ships across the Indian Ocean to carry bulkier cargo."
      ],
      balanced: [
        "Overland trails excelled at high-value, lightweight goods like silk and manuscripts, whereas the <strong>Maritime Silk Road</strong> linked ports in China, Southeast Asia, India, and the Red Sea—allowing ships timed to seasonal monsoon winds to transport heavier ceramics and spices."
      ],
      expanded: [
        "The overland and maritime networks complemented each other for centuries. Overland caravans crossed arid steppes and oasis cities with high transit taxes, while the <strong>Maritime Silk Road</strong> harnessed predictable Indian Ocean monsoon cycles to move bulk porcelain, pepper, and textiles faster and at lower cost."
      ]
    }
  },
  india: {
    prompt: "Zoom in on India’s role and key Silk Road hubs",
    variants: {
      compressed: [
        "India sat at the crossroads of overland mountain spurs and Indian Ocean ports, exporting spices, cotton, and gems while spreading Buddhism and mathematical ideas."
      ],
      balanced: [
        "Connected via northern passes into the Kushan territories and bustling coastal ports like Muziris and Bharuch, India acted as a central hinge of the Silk Road—trading pepper, fine textiles, and precious stones while transmitting Buddhism, astronomy, and numerals."
      ],
      expanded: [
        "Far from a passive stopover, the Indian subcontinent anchored both branches of the network. Overland spurs linked Taxila and Mathura to Central Asian oases, while ports along the Malabar and Coromandel coasts connected Roman and Southeast Asian merchants—fueling the spread of Buddhist monasteries, Sanskrit texts, and Indian spices."
      ]
    }
  }
};

const sculptCard = document.getElementById("sculptCard");
const depthLabel = document.getElementById("depthLabel");
const cardCopy = document.getElementById("cardCopy");
const userBubble = document.querySelector(".user-bubble");
const rerollBtn = document.getElementById("rerollBtn");
const undoBtn = document.getElementById("undoBtn");
const chatScroll = document.getElementById("chatScroll");
const scrollFab = document.getElementById("scrollFab");

let activeKey = "silkRoad";
let currentState = "balanced";
let variantIdx = 0;
const historyStack = [];

function render({ key = activeKey, state = currentState, idx = variantIdx }, record = true) {
  if (record) {
    historyStack.push({ key: activeKey, state: currentState, idx: variantIdx });
    undoBtn.disabled = false;
  }

  activeKey = key;
  currentState = state;
  variantIdx = idx;

  const entry = RESPONSES[key];
  userBubble.textContent = entry.prompt;
  sculptCard.dataset.state = state;

  const labels = {
    compressed: "SCULPT · COMPRESSED (15%)",
    balanced: "SCULPT · BALANCED (50%)",
    expanded: "SCULPT · EXPANDED (95%)"
  };
  depthLabel.textContent = labels[state];

  const options = entry.variants[state];
  cardCopy.innerHTML = `<p>${options[variantIdx % options.length]}</p>`;
}

rerollBtn.addEventListener("click", () => {
  render({ idx: variantIdx + 1 }, true);
});

undoBtn.addEventListener("click", () => {
  const prev = historyStack.pop();
  if (!prev) return;
  render(prev, false);
  undoBtn.disabled = historyStack.length === 0;
});

document.querySelectorAll(".followup-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    const topic = btn.dataset.topic;
    if (!RESPONSES[topic]) return;
    render({ key: topic, state: "balanced", idx: 0 }, true);
    chatScroll.scrollTo({ top: 0, behavior: "smooth" });
  });
});

scrollFab.addEventListener("click", () => {
  chatScroll.scrollTo({ top: chatScroll.scrollHeight, behavior: "smooth" });
});

render({ key: "silkRoad", state: "balanced", idx: 0 }, false);
