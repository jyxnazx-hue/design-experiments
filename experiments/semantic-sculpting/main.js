const TOPICS = {
  silkRoad: {
    title: "The Silk Road",
    tag: "HISTORY · EURASIA",
    variants: {
      compressed: [
        "A shifting network of land and sea routes across Eurasia moving goods, ideas, and technologies mainly through regional relay trade.",
        "Interlocking overland and maritime corridors linking East Asia and the Mediterranean through short-stage regional trade."
      ],
      balanced: [
        "Linking hubs such as Chang’an (Xi’an), Samarkand, and Mediterranean ports, the Silk Road carried silk, spices, glass, metalwork, and horses across overland caravan and sea lanes. Most merchants traveled only segments of the journey, passing goods through oasis hubs.",
        "Spanning desert oases and Indian Ocean ports, the Silk Road operated as a relay network. Silk, ceramics, and spices moved westward while glassware, horses, and metals moved eastward across regional markets."
      ],
      expanded: [
        "Beyond commerce, these routes carried papermaking, printing, and religious traditions such as Buddhism and Islam across regions. Shifting empires, caravan risks, and maritime trade gradually reshaped how distant societies connected.",
        "Through multi-step relay trade across oasis cities like Dunhuang and Samarkand, the network spread technology, art, and ideas alongside goods—with sea routes increasingly complementing overland paths."
      ]
    }
  },
  relay: {
    title: "Relay Trade Mechanics",
    tag: "HISTORY · TRADE FLOW",
    variants: {
      compressed: [
        "Few merchants traveled the entire Silk Road; goods moved in stages from one regional hub to the next."
      ],
      balanced: [
        "Caravan and sea journeys were segmented across oasis towns, mountain passes, and ports. Local middlemen handled tariffs, translation, and transport before passing cargo onward."
      ],
      expanded: [
        "Relay trade reduced single-trip risk and matched local seasonal conditions, though every handoff added cost and shaped how stories, weights, and goods transformed along the route."
      ]
    }
  }
};

const card = document.getElementById("sculptCard");
const depthLabel = document.getElementById("depthLabel");
const cardTitle = card.querySelector(".m-card-title");
const cardMetaTag = card.querySelector(".m-card-meta span:first-child");
const cardCopy = document.getElementById("cardCopy");
const rerollBtn = document.getElementById("rerollBtn");
const undoBtn = document.getElementById("undoBtn");
const nextTopicBtn = document.getElementById("nextTopicBtn");

let activeTopicKey = "silkRoad";
let currentState = "balanced";
let variantIndex = 0;
const history = [];

function render({ topicKey = activeTopicKey, state = currentState, index = variantIndex }, record = true) {
  if (record) {
    history.push({ topicKey: activeTopicKey, state: currentState, index: variantIndex });
    undoBtn.disabled = false;
  }

  activeTopicKey = topicKey;
  currentState = state;
  variantIndex = index;

  const topic = TOPICS[topicKey];
  cardTitle.textContent = topic.title;
  cardMetaTag.textContent = topic.tag;
  card.dataset.state = state;

  const labels = {
    compressed: "COMPRESSED · 15%",
    balanced: "BALANCED · 50%",
    expanded: "EXPANDED · 95%"
  };
  depthLabel.textContent = labels[state];

  const list = topic.variants[state];
  cardCopy.innerHTML = `<p>${list[variantIndex % list.length]}</p>`;
}

rerollBtn.addEventListener("click", () => {
  render({ index: variantIndex + 1 }, true);
});

undoBtn.addEventListener("click", () => {
  const prev = history.pop();
  if (!prev) return;
  render(prev, false);
  undoBtn.disabled = history.length === 0;
});

nextTopicBtn.addEventListener("click", () => {
  const isRelay = activeTopicKey === "relay";
  render({ topicKey: isRelay ? "silkRoad" : "relay", index: 0 }, true);
  nextTopicBtn.textContent = isRelay ? "Next: Relay Trade →" : "Back: Silk Road →";
});

render({ topicKey: "silkRoad", state: "balanced", index: 0 }, false);